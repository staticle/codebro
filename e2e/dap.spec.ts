import { test, expect, openHarness } from './fixtures';
import { debugCase } from './languages';
import type { LanguageId } from '../src/types';

/**
 * DAP client lifecycle regressions that the per-language suite does not hit:
 * a session that is stopped while it is still starting must stay stopped and
 * must not leave an adapter process behind in the guest.
 */

test.beforeAll(async ({ workerPage }) => {
  await openHarness(workerPage);
  await workerPage.evaluate(() => window.e2e.boot());
});

test('disconnecting while connecting leaves no adapter behind', async ({ workerPage }) => {
  test.setTimeout(10 * 60_000);
  const go = debugCase('go');
  await workerPage.evaluate(() => window.e2e.ensure('go'));

  // Start a real Go session and stop it before the adapter is spawned. The
  // connect promise resolves once the abandoned attempt has wound down.
  const options = {
    language: 'go' as LanguageId,
    file: go.file,
    code: go.code,
    breakpoints: [],
  };
  const state = await workerPage.evaluate(
    (value) => window.e2e.debug.abandon(value),
    options,
  );
  expect(state.status).toBe('terminated');

  // `[ ]` keeps the pattern from matching the shell that runs pgrep itself.
  const leftover = await workerPage.evaluate(async () => {
    const dlv = await window.e2e.exec('sh', ['-c', 'pgrep -af "dlv[ ]dap" || true']);
    const socat = await window.e2e.exec('sh', ['-c', 'pgrep -af "socat[ ]" || true']);
    return `${dlv.stdout}\n${socat.stdout}`.trim();
  });
  expect(leftover).toBe('');
});

// `@serial`: the adapter gets a 180 s budget to emit `initialized`, which a
// second guest on the host can eat; the test runs alone after the groups.
test('keeps output that never got a trailing newline @serial', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  await workerPage.evaluate(() => window.e2e.ensure('python'));
  const options = {
    language: 'python' as LanguageId,
    file: '/work/e2e-tail.py',
    code: 'print("tail-no-newline", end="")\n',
    breakpoints: [],
  };
  const state = await workerPage.evaluate(
    (value) => window.e2e.debug.open(value).then(() => window.e2e.debug.waitFor('terminated')),
    options,
  );
  expect(state.console.join('\n')).toContain('tail-no-newline');
  await workerPage.evaluate(() => window.e2e.debug.close());
});
