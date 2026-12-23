/**
 * Classification of language-server startup failures.
 */

/**
 * Whether starting the server again can plausibly succeed. A worker that could
 * not load its runtime or a server that timed out or exited is worth
 * retrying; a language with no registered server is deterministic.
 */
export function isRetryableStartError(error: unknown): boolean {
  if (!(error instanceof Error)) return true;
  return !/No language server is available/.test(error.message);
}
