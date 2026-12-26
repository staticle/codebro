import { expect, test } from './fixtures';
import { seedProblems } from './problems';

/**
 * The knowledge base and notes: the lessons sheet, the DSA visualisations, the
 * lesson playground/notes pane, bookmarks on the main screen and the notes
 * page. No guest is needed for any of it.
 */
test('the lessons sheet opens a lesson with playground and notes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Learning' }).click();
  await expect(page.getByText("Today's reviews")).toBeVisible();
  await expect(page.getByText('Readiness', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Browse lessons' }).click();
  await page.getByPlaceholder('Search lessons').fill('Pascal');
  // The query commits on Enter, not per keystroke.
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: /Pascal/ }).first().click();

  // The selection is the URL, so the lesson survives a reload or a share.
  await expect(page).toHaveURL(/\/learning\/lessons\/pascals-triangle$/);
  // The header back button replaces the old section sub-tabs.
  await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeVisible();
  // Read-only CodeMirror blocks render the lesson's code.
  await expect(page.locator('.cm-editor').first()).toBeVisible();

  // The playground pane renders the full workspace for the linked problem.
  await expect(page.getByRole('button', { name: 'Bookmark', exact: true })).toBeVisible();

  await page.getByRole('tab', { name: 'Notes' }).click();
  const editor = page.getByTestId('markdown-editor').locator('.cm-content');
  // Notes are WYSIWYG: no line-number gutter, no active-line highlight, and
  // the app's prose font instead of the code editor's monospace stack.
  await expect(page.locator('[data-testid="markdown-editor"] .cm-lineNumbers')).toHaveCount(0);
  await expect(page.locator('[data-testid="markdown-editor"] .cm-activeLine')).toHaveCount(0);
  const editorStyle = await editor.evaluate((element) => {
    const style = getComputedStyle(element.closest('.cm-scroller') ?? element);
    return { fontFamily: style.fontFamily, letterSpacing: style.letterSpacing };
  });
  expect(editorStyle.fontFamily).not.toContain('Cascadia');
  expect(editorStyle.letterSpacing).not.toBe('normal');
  // The editor fills the notes pane instead of collapsing to one line.
  const editorBox = await page.getByTestId('markdown-editor').boundingBox();
  expect(editorBox?.height ?? 0).toBeGreaterThan(150);
  await editor.click();
  await page.keyboard.type('Spaced repetition note');
  await expect(editor).toContainText('Spaced repetition note');

  // The toolbar wraps the selection in markdown, which stays editable as-is.
  await page.keyboard.press('Control+a');
  await page.getByRole('button', { name: 'Bold' }).click();
  await expect(editor).toContainText('**Spaced repetition note**');

  // Preview replaces the source with the rendered note; Edit brings it back.
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(page.getByTestId('markdown-preview')).toContainText('Spaced repetition note');
  await expect(page.getByTestId('markdown-editor')).toBeHidden();
  // Exact: the always-mounted playground's "Editor settings" button would
  // otherwise match the same loose name.
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByTestId('markdown-editor')).toBeVisible();

  // The note shows up on the all-notes page and survives a reload. The lesson
  // pane unmounts with its editor, so wait for it before matching the note.
  await page.getByRole('button', { name: 'Notes' }).click();
  await expect(page.getByTestId('markdown-editor')).toHaveCount(0);
  await expect(page.getByText('Spaced repetition note')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Spaced repetition note')).toBeVisible();
});

test('the problem library card routes to the problemset', async ({ page }) => {
  await page.goto('/learning');
  await page.getByRole('button', { name: 'Explore problems' }).click();
  await expect(page).toHaveURL(/\/problemset$/);
});

test('the DSA card opens the visualisation browser and player', async ({ page }) => {
  await page.goto('/learning');
  await page.getByRole('button', { name: 'Open visualiser' }).click();
  await expect(page).toHaveURL(/\/learning\/dsa$/);
  await expect(page.getByText('Stack (array)')).toBeVisible();

  // The header back button walks history back to the hub the card opened from.
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/\/learning$/);
  await page.getByRole('button', { name: 'Open visualiser' }).click();
  await expect(page).toHaveURL(/\/learning\/dsa$/);

  await page.getByText('Stack (array)').click();
  await expect(page).toHaveURL(/\/learning\/dsa\/stack-array$/);

  // Running an operation appends its steps and autoplays from the first; pause
  // immediately on that frame, then walk the rest with the arrow keys.
  await page.getByRole('button', { name: 'Push values' }).click();
  await page.keyboard.press(' ');
  await expect(page.getByText('Push 42 — it lands on top.')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Push 7 — it lands on top.')).toBeVisible();

  // The side panel carries the tutorial and the quiz.
  await page.getByRole('tab', { name: 'Tutorial' }).click();
  await expect(page.getByRole('heading', { name: 'Operations' })).toBeVisible();
  await page.getByRole('tab', { name: 'Quiz' }).click();
  // The shared challenge card: pick, Check, then the verdict explains.
  await page.getByRole('button', { name: '19' }).click();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText(/A stack is LIFO/)).toBeVisible();
});

test('a lesson URL deep-links and the solution is revealed on demand', async ({ page }) => {
  await page.goto('/learning/lessons/set-matrix-zeroes');
  await expect(page.getByText('Set Matrix Zeroes').first()).toBeVisible();
  await expect(page.getByText('Worked solution')).toHaveCount(0);

  // Links in the imported markdown render as links; external ones open a tab.
  const inPlace = page.getByRole('link', { name: 'in place' });
  await expect(inPlace).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/In-place_algorithm');
  await expect(inPlace).toHaveAttribute('target', '_blank');

  await page.getByRole('button', { name: 'Reveal solution' }).click();
  await expect(page.getByText('Worked solution')).toBeVisible();

  // Grading records an SM-2 review that survives a reload.
  await page.getByRole('button', { name: 'Good' }).click();
  const nextDue = page.getByText(/Next review in \d+d/);
  await expect(nextDue).toBeVisible();
  const schedule = await nextDue.textContent();
  await page.reload();
  await expect(page.getByText(schedule ?? '')).toBeVisible();
  await expect(page.getByText('Worked solution')).toHaveCount(0);
});

test('the workspace Review tab schedules a problem', async ({ page }) => {
  await seedProblems(page);
  await page.goto('/');
  await page.getByRole('link', { name: /^1\. Two Sum/ }).first().click();
  await page.getByRole('tab', { name: 'Review' }).click();
  await expect(page.getByText('Spaced repetition')).toBeVisible();
  await page.getByRole('button', { name: 'Good' }).click();
  await expect(page.getByText(/Next review in \d+d/)).toBeVisible();
});

test('bookmarks live in the header section and can be removed', async ({ page }) => {
  await seedProblems(page);
  await page.goto('/');
  // The browser profile persists between runs: a bookmark leaked by an
  // earlier run would collide with this one, so start from a clean slate.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  // The fixture and the real corpus both contain a "Two Sum", and the fixture
  // owns the `two-sum` slug, so open the fixture row by its display id.
  await page.getByRole('link', { name: /^90001\. Two Sum/ }).first().click();
  await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
  await page.getByRole('button', { name: 'Back to problems' }).click();

  await page.getByRole('button', { name: 'Bookmarks', exact: true }).click();
  await expect(page).toHaveURL(/\/bookmarks$/);
  // Wait for the bookmarks page to mount: the problemset stays mounted while
  // the lazy page chunk loads, and its rows would match a loose text query.
  await expect(page.getByText('Problems you saved for later.')).toBeVisible();
  await expect(page.getByText('90001. Two Sum')).toBeVisible();

  await page.getByRole('button', { name: 'Remove bookmark' }).click();
  await expect(page.getByText('No bookmarks yet.')).toBeVisible();
});

test('a per-problem note appears on the notes page', async ({ page }) => {
  await seedProblems(page);
  await page.goto('/');
  await page.getByRole('link', { name: /^1\. Two Sum/ }).first().click();
  await page.getByRole('tab', { name: 'Notes' }).click();
  const editor = page.getByTestId('markdown-editor').locator('.cm-content');
  await editor.click();
  await page.keyboard.type('Hash map, one pass');
  await expect(editor).toContainText('Hash map, one pass');

  await page.getByRole('button', { name: 'Back to problems' }).click();
  await page.getByRole('button', { name: 'Notes' }).click();
  await expect(page.getByText('Hash map, one pass')).toBeVisible();
});

test('CodeLingo runs a DSA lesson and keeps the progress', async ({ page }) => {
  await page.goto('/learning/courses');
  // Start from a clean CodeLingo slice so hearts, XP and completion are known.
  await page.evaluate(() => {
    const raw = localStorage.getItem('codebro-state');
    if (!raw) return;
    const stored = JSON.parse(raw);
    delete stored.state?.codelingo;
    localStorage.setItem('codebro-state', JSON.stringify(stored));
  });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeVisible();
  await expect(page.getByText('Data Structures & Algorithms')).toBeVisible();
  await expect(page.getByText('Daily quest')).toBeVisible();

  await page.getByRole('button', { name: 'DSA Roadmap track' }).click();
  await page.getByRole('button', { name: /Start lesson/ }).first().click();
  await expect(page).toHaveURL(/\/learning\/courses\/big-o-basics$/);

  // The lesson is lazy-loaded: wait for it to mount before using its shortcuts.
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible();
  // Loop over n elements: O(n) is shortcut 3.
  await page.keyboard.press('3');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Nicely done!')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();

  // Nested loop: O(n) is wrong, and a wrong answer costs a heart.
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Not quite.')).toBeVisible();
  await expect(page.getByTestId('codelingo-hearts')).toHaveText('4');

  // The path and the daily quest resume from the persisted store.
  await page.goto('/learning/courses/dsa');
  await expect(page.getByText('10 / 30 XP')).toBeVisible();
  await expect(page.getByRole('button', { name: /Start lesson: Big-O basics/ })).toBeVisible();
  await page.reload();
  await expect(page.getByText('10 / 30 XP')).toBeVisible();
});

test('CodeLingo brings a missed exercise back at the end of the lesson', async ({ page }) => {
  await page.goto('/learning/courses');
  // Start from a clean CodeLingo slice so the queue is the whole lesson.
  await page.evaluate(() => {
    const raw = localStorage.getItem('codebro-state');
    if (!raw) return;
    const stored = JSON.parse(raw);
    delete stored.state?.codelingo;
    localStorage.setItem('codebro-state', JSON.stringify(stored));
  });
  await page.reload();
  await page.goto('/learning/courses/dsa');

  await page.getByRole('button', { name: /Start lesson/ }).first().click();
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible();

  // Big-O basics: the loop is O(n) (shortcut 3); answer it and move on.
  await page.keyboard.press('3');
  await page.getByRole('button', { name: 'Check' }).click();
  await page.getByRole('button', { name: 'Next' }).click();

  // Miss the nested loop: it moves to the back of the queue.
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Not quite.')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();

  // Binary search is O(log n) (2); the hash map lookup is O(1) (1).
  await page.keyboard.press('2');
  await page.getByRole('button', { name: 'Check' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Check' }).click();
  await page.getByRole('button', { name: 'Next' }).click();

  // The missed exercise is asked again before the lesson can complete.
  await expect(page.getByText('What is the time complexity of this nested loop?')).toBeVisible();
  await page.keyboard.press('3');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Nicely done!')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Lesson complete!')).toBeVisible();
});

test('CodeLingo switches to a language track and plays its first lesson', async ({ page }) => {
  await page.goto('/learning/courses');
  await page.getByRole('button', { name: 'Python3 track' }).click();
  await expect(
    page.getByText('Python3 roadmap: fundamentals to machine coding'),
  ).toBeVisible();

  await page.getByRole('button', { name: /Start lesson/ }).first().click();
  await expect(page).toHaveURL(/\/learning\/courses\/python3-/);

  // A language lesson interleaves its guide with its exercises: a short group
  // of concept cards, one per screen, then the exercise they set up.
  await expect(page.getByText('Lesson guide')).toBeVisible();
  await expect(page.getByText(/concept 1 of \d+/)).toBeVisible();
  const nextConcept = page.getByRole('button', { name: 'Next concept' });
  await nextConcept.click();
  await expect(page.getByText(/concept 2 of \d+/)).toBeVisible();
  for (let card = 0; card < 10 && (await nextConcept.count()); card++) {
    await nextConcept.click();
  }
  await page.getByRole('button', { name: 'Try it' }).click();

  // The lesson is lazy-loaded: wait for it to mount before using its shortcuts.
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible();
  // Option 1 is a wrong answer for the first exercise: the guide card that
  // covers the miss comes back as a reminder, and the exercise is queued for
  // the end of the lesson instead of being retried on the spot.
  await page.keyboard.press('1');
  await expect(page.getByRole('button', { name: 'Check' })).toBeEnabled();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Not quite.')).toBeVisible();
  await expect(page.getByTestId('codelingo-reminder')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();

  // The next concept follows its exercise, then the exercise that comes with it.
  await expect(page.getByText('Lesson guide')).toBeVisible();
  await expect(page.getByRole('button', { name: /Try it|Next concept/ })).toBeVisible();
});

test('CodeLingo plays a lesson from the Engineering track', async ({ page }) => {
  await page.goto('/learning/courses');
  await page.getByRole('button', { name: 'Engineering Roadmap track' }).click();
  await expect(
    page.getByText('Design patterns, systems & distributed algorithms'),
  ).toBeVisible();

  await page.getByRole('button', { name: /Start lesson/ }).first().click();
  await expect(page).toHaveURL(/\/learning\/courses\/patterns-creational$/);

  // The lesson is lazy-loaded: wait for it to mount before using its shortcuts.
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible();
  await page.keyboard.press('1');
  await expect(page.getByRole('button', { name: 'Check' })).toBeEnabled();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText(/Nicely done!|Not quite\./)).toBeVisible();
});

test('CodeLingo reviews the challenges answered wrong', async ({ page }) => {
  await page.goto('/learning/courses');
  // Start from a clean CodeLingo slice so the mistake list is empty.
  await page.evaluate(() => {
    const raw = localStorage.getItem('codebro-state');
    if (!raw) return;
    const stored = JSON.parse(raw);
    delete stored.state?.codelingo;
    localStorage.setItem('codebro-state', JSON.stringify(stored));
  });
  await page.reload();
  await page.goto('/learning/courses/dsa');

  // Miss the first DSA challenge: option 1 is wrong, option 3 is O(n).
  await page.getByRole('button', { name: /Start lesson/ }).first().click();
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible();
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Not quite.')).toBeVisible();

  // The path offers the review, which opens the synthetic review lesson.
  await page.goto('/learning/courses');
  await expect(page.getByText('Mistake review')).toBeVisible();
  await page.getByRole('button', { name: 'Review mistakes' }).click();
  await expect(page).toHaveURL(/\/learning\/courses\/mistake-review$/);

  // Answer it right: the review is practice, so it clears the mistake.
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible();
  await page.keyboard.press('3');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Nicely done!')).toBeVisible();

  // With nothing missed, the review card is gone from the path.
  await page.goto('/learning/courses');
  await expect(page.getByText('Mistake review')).toHaveCount(0);
});
