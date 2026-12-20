// Drives Gemini's web app in a real browser over CDP (Chrome DevTools
// Protocol). Used by `solgen-api.mjs --transport gemini` as a drop-in for the
// chat API: `ask(prompt)` returns the answer text, with a pool of tabs so
// several prompts run at once.
//
//   import { createGeminiSession } from './gemini-cdp.mjs';
//   const session = await createGeminiSession({ cdp: 'http://127.0.0.1:9222', tabs: 3 });
//   const answer = await session.ask(prompt);
//   await session.close();
//
// The browser must already be listening for CDP connections, e.g.
//
//   brave-browser --remote-debugging-port=9222 --user-data-dir=/tmp/brave-cdp
//
// and signed in to Gemini. Each prompt starts from a fresh chat so answers do
// not inherit the previous problem's context: after the first load the tab
// stays put and a new chat is started in place through the app's own control,
// which avoids a full page load (and its bot-check interstitial) per prompt.
// A full reload is the fallback when the in-place new chat cannot be confirmed.
import { chromium } from '@playwright/test';

const GEMINI_URL = 'https://gemini.google.com/app?hl=en-IN';

const EDITOR = 'rich-textarea .ql-editor[contenteditable="true"]';
const RESPONSE = 'model-response';

/** Controls that start a new chat, in preference order: the sidebar button,
 *  any element labelled "... new chat", then the sparkle logo button. */
const NEW_CHAT_SELECTORS = [
  'a[aria-label="New chat"]',
  'a[aria-label*="new chat" i]',
  '[data-test-id="side-nav-sparkle-button"]',
];

/** One line of what the page currently shows, for failures that would
 *  otherwise be a bare locator timeout (sign-in walls, captchas, quota). */
async function describePage(page) {
  const text = await page.locator('body').innerText().catch(() => '');
  return text.replace(/\s+/g, ' ').slice(0, 600) || '(empty page)';
}

/** Gemini copies the answer's markdown source (code fences intact, `$var`
 *  not mangled into math) as the text/plain clipboard flavor. Intercept
 *  `navigator.clipboard.write` in the page and click Copy, so the markdown is
 *  captured without touching the OS clipboard (parallel tabs would race). */
async function copyMarkdown(page, response) {
  await page.evaluate(() => {
    window.__geminiCopied = undefined;
    const clipboard = navigator.clipboard;
    if (!clipboard?.write) return;
    const original = clipboard.write.bind(clipboard);
    clipboard.write = async (data) => {
      try {
        for (const item of Array.from(data ?? [])) {
          if (!item.types.includes('text/plain')) continue;
          window.__geminiCopied = await (await item.getType('text/plain')).text();
          break;
        }
      } catch {
        // fall through to the real clipboard write
      }
      return original(data).catch(() => {});
    };
  });
  const button = response.locator('copy-button button, button[aria-label="Copy"]').first();
  if ((await button.count()) === 0) return undefined;
  await button.click({ timeout: 10_000 }).catch(() => {});
  return page.evaluate(() => window.__geminiCopied);
}

/** Gemini streams the answer in: the text is final once it stops changing for
 *  a couple of polls and nothing inside the response is still busy. */
async function waitForAnswer(page, response, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let last = '';
  let stable = 0;
  for (;;) {
    if (Date.now() > deadline) throw new Error(`Gemini response timed out after ${timeoutMs} ms`);
    await page.waitForTimeout(1000);
    const busy = await response
      .evaluate((element) => element.querySelector('[aria-busy="true"]') !== null)
      .catch(() => false);
    const text = await response.innerText().catch(() => '');
    if (text === last && text.trim() && !busy) stable++;
    else stable = 0;
    last = text;
    if (stable >= 2) break;
  }
  // `message-content` holds the answer proper; `model-response` also carries
  // the "Gemini said" label and disclaimers. The rendered text is the fallback:
  // markdown rendering mangles `$var` into math, so the copied markdown wins.
  const markdown = await copyMarkdown(page, response);
  if (typeof markdown === 'string' && markdown.trim()) return markdown;
  return response
    .locator('message-content')
    .first()
    .innerText()
    .catch(() => last);
}

/** Starts a new chat in the already-loaded tab. Confirms the swap happened —
 *  the editor is back and no previous response remains in the DOM — so a
 *  missed click can never leak the previous problem's context into the next
 *  answer. Returns false when no control worked, and the caller reloads. */
async function startNewChat(page) {
  for (const selector of NEW_CHAT_SELECTORS) {
    const control = page.locator(selector).first();
    const visible = await control.isVisible({ timeout: 2_000 }).catch(() => false);
    if (!visible) continue;
    await control.click({ timeout: 10_000 }).catch(() => {});
    const deadline = Date.now() + 15_000;
    for (;;) {
      const editorVisible = await page
        .locator(EDITOR)
        .first()
        .isVisible()
        .catch(() => false);
      const stale = await page.locator(RESPONSE).count().catch(() => 1);
      if (editorVisible && stale === 0) return true;
      if (Date.now() > deadline) break;
      await page.waitForTimeout(500);
    }
  }
  return false;
}

/** Waits for the chat editor, reporting what the page showed when it never
 *  appears (sign-in walls, captchas, the "unusual traffic" interstitial). */
async function ensureEditor(page) {
  const editor = page.locator(EDITOR).first();
  try {
    await editor.waitFor({ state: 'visible', timeout: 60_000 });
    return editor;
  } catch {
    throw new Error(`Gemini editor never appeared (${page.url()}): ${await describePage(page)}`);
  }
}

async function askOnPage(page, prompt, timeoutMs) {
  // The tab loads the app once; every later prompt clears the conversation in
  // place. A failed new-chat confirmation falls back to a full reload rather
  // than risk answering with the previous conversation still on screen.
  if (!(page.__geminiLoaded && (await startNewChat(page)))) {
    await page.goto(GEMINI_URL, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    // That URL restores the last conversation, whose answer would otherwise
    // sit in the DOM and be captured as this prompt's. Clear it, or refuse to
    // ask rather than file another problem's code.
    if ((await page.locator(RESPONSE).count().catch(() => 0)) > 0 && !(await startNewChat(page))) {
      throw new Error(`Gemini restored a previous conversation and would not start a new chat (${page.url()})`);
    }
  }
  const editor = await ensureEditor(page);
  page.__geminiLoaded = true;
  // Only a response that appears after this prompt is sent may be read: a
  // restored conversation's finished answer is already stable, so waiting on
  // it would return at once and look like an answer to this prompt.
  const before = await page.locator(RESPONSE).count().catch(() => 0);
  await editor.click();
  await page.keyboard.insertText(prompt);
  await page.keyboard.press('Enter');
  try {
    await page.waitForFunction(
      ({ selector, count }) => document.querySelectorAll(selector).length > count,
      { selector: RESPONSE, count: before },
      { timeout: 120_000 },
    );
  } catch {
    // Quota walls, sign-in redirects and captchas all look like "no answer":
    // say what the page showed so the failure is diagnosable.
    throw new Error(`Gemini did not answer; page says: ${await describePage(page)}`);
  }
  const response = page.locator(RESPONSE).last();
  await response.waitFor({ state: 'visible', timeout: 30_000 });
  const answer = await waitForAnswer(page, response, timeoutMs);
  if (!answer.trim()) throw new Error('Gemini returned an empty answer');
  return answer;
}

/**
 * Connects to an already-running browser and opens `tabs` Gemini tabs. `ask`
 * hands each prompt to a free tab and waits for the answer, so at most `tabs`
 * prompts run at once.
 */
export async function createGeminiSession(options = {}) {
  const cdp = options.cdp ?? 'http://127.0.0.1:9222';
  const tabs = Math.max(1, options.tabs ?? 2);
  const timeoutMs = options.timeoutMs ?? 600_000;
  const browser = await chromium.connectOverCDP(cdp, { timeout: 30_000 });
  const context = browser.contexts()[0] ?? (await browser.newContext());
  const pages = [];
  for (let index = 0; index < tabs; index++) pages.push(await context.newPage());
  const available = [...pages];
  const waiting = [];
  const acquire = () => {
    const page = available.pop();
    if (page) return Promise.resolve(page);
    return new Promise((resolve) => waiting.push(resolve));
  };
  const release = (page) => {
    const next = waiting.shift();
    if (next) next(page);
    else available.push(page);
  };
  return {
    async ask(prompt) {
      const page = await acquire();
      try {
        return await askOnPage(page, prompt, timeoutMs);
      } finally {
        release(page);
      }
    },
    async close() {
      for (const page of pages) await page.close().catch(() => {});
      await browser.close().catch(() => {});
    },
  };
}
