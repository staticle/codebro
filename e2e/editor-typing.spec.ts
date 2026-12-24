import { expect, test } from './fixtures';
import { seedProblems } from './problems';

/**
 * Typing latency in the editor with a heavy persisted slice.
 *
 * Two regressions are guarded here. The first is the persistence path: the
 * stored slice carries every problem's buffer, so a save on each keystroke
 * serializes and writes megabytes while the editor is typing. The writes must
 * coalesce into a single save after the burst. The second is render scope: a
 * keystroke must re-render the editor pane, not the whole workspace tree, or
 * every key pays for the statement, the tests and the dock re-rendering.
 */

const MARKER = 'zzqx-typing-marker';
const DRAFTS = 200;
const TYPE_DELAY_MS = 40;

/** What the page records during the burst: storage writes and long tasks. */
interface Recorder {
  writes: number[];
  longTasks: number[];
}

/** The problem's own id in the fixture set; the drafts live far above it. */
interface SeededState {
  language: string;
  codeByProblem: Record<number, Record<string, string>>;
  activeProblemId: number;
  solved: number[];
  notes: Record<string, string>;
  bookmarks: number[];
  reviews: Record<string, unknown>;
  activity: Record<string, number[]>;
  seenNotifications: string[];
  breakpoints: Record<string, number[]>;
}

test('typing coalesces the storage save and leaves the main thread free', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  await seedProblems(page);
  await page.addInitScript(
    (drafts: number) => {
      // Seed once per tab: a reload in this spec must read the flushed save,
      // not a fresh heavy slice that would hide what the flush wrote, while a
      // new run never inherits a previous run's buffer.
      if (!sessionStorage.getItem('codebro-typing-seeded')) {
        sessionStorage.setItem('codebro-typing-seeded', '1');
        const codeByProblem: Record<number, Record<string, string>> = {};
        for (let i = 1000; i < 1000 + drafts; i++) {
          codeByProblem[i] = {
            javascript: `// draft ${i}\n${'x'.repeat(3000)}`,
            python3: `# draft ${i}\n${'y'.repeat(3000)}`,
          };
        }
        const state = {
          language: 'javascript',
          codeByProblem,
          activeProblemId: 1,
          solved: [],
          notes: {},
          bookmarks: [],
          reviews: {},
          activity: {},
          seenNotifications: [],
          breakpoints: {},
        } satisfies SeededState;
        localStorage.setItem('codebro-state', JSON.stringify({ state, version: 5 }));
      }
      const recorder = { writes: [], longTasks: [] } as Recorder;
      (window as unknown as { __typingRecorder?: Recorder }).__typingRecorder = recorder;
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        const started = performance.now();
        const result = original.call(this, key, value);
        recorder.writes.push(performance.now() - started);
        return result;
      };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) recorder.longTasks.push(entry.duration);
      }).observe({ entryTypes: ['longtask'] });
    },
    DRAFTS,
  );

  await page.goto('/problems/two-sum');
  // The driver is built asynchronously and lands above the solution while the
  // first keys are being typed: the editor must keep every keystroke as it
  // arrives. The caret belongs in the writable body: one line below the
  // locked signature of the fixture's starter.
  await page.locator('.cm-line', { hasText: 'var twoSum' }).first().click();
  await page.keyboard.press('ArrowDown');

  await page.evaluate(() => {
    const recorder = (window as unknown as { __typingRecorder: Recorder }).__typingRecorder;
    recorder.writes.length = 0;
    recorder.longTasks.length = 0;
  });
  // Let any save scheduled before the burst land first, so the burst is
  // measured on its own.
  await page.waitForTimeout(400);
  await page.keyboard.type(MARKER, { delay: TYPE_DELAY_MS });
  const duringBurst = await page.evaluate(() => {
    const recorder = (window as unknown as { __typingRecorder: Recorder }).__typingRecorder;
    return {
      writes: [...recorder.writes],
      longTaskMs: recorder.longTasks.reduce((a, b) => a + b, 0),
    };
  });

  // A burst of keystrokes must not save per key: the save coalesces into one
  // write after the last key. A main-thread stall longer than the debounce
  // window can slip a coalesced write through mid-burst, so the guard is a
  // budget, not zero. Measured before the fix: one 1.8MB save per keystroke,
  // i.e. 18 for this burst, plus ~6s of long tasks.
  expect(
    duringBurst.writes.length,
    'storage writes during the typing burst',
  ).toBeLessThanOrEqual(3);
  // Render scope: the keystroke must not re-render the whole workspace. The
  // budget is generous for slow CI hosts; the pre-fix total was 6300ms here.
  expect(duringBurst.longTaskMs, 'long tasks during the typing burst').toBeLessThan(2500);

  // After the burst the coalesced save lands and carries the typed text. A
  // stall-flushed mid-burst save can carry a partial buffer, so poll for the
  // settled save rather than reading once.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('codebro-state') ?? ''), {
      timeout: 5_000,
    })
    .toContain(MARKER);

  // A reload reads the save back: the buffer survives, and the editor shows it.
  await page.reload();
  await expect(page.locator('.cm-line', { hasText: MARKER }).first()).toBeVisible();
  await page.close();
});