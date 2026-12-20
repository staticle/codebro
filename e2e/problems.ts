import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

/**
 * The app ships with no problems of its own, so every spec that drives the app
 * UI seeds this fixture before the bundle runs.
 */
const TWO_SUM = JSON.parse(
  readFileSync(new URL('./fixtures/two-sum.json', import.meta.url), 'utf8'),
) as Record<string, unknown>;

/** Injects the fixture problem set the app opens on. */
export async function seedProblems(
  page: Page,
  problems: Record<string, unknown>[] = [TWO_SUM],
): Promise<void> {
  await page.addInitScript((injected) => {
    (window as unknown as { __CODEBRO_PROBLEMS__?: unknown }).__CODEBRO_PROBLEMS__ = injected;
  }, problems);
}
