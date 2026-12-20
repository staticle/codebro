/**
 * Classification of language-server startup failures.
 *
 * The check is by name and message rather than by importing the error classes:
 * those live in the guest kernel's chunk, and the worker-hosted servers must
 * not load the VM just to classify a failure.
 */

/** Errors that mean retrying cannot help: the browser or the image lacks the server. */
function isPermanentStartError(error: Error): boolean {
  if (error.name === 'VmSupportError' || error.name === 'VmAssetError') return true;
  return /is not in the VM image/.test(error.message);
}

/**
 * Whether starting the server again can plausibly succeed. A browser without
 * JSPI, assets that are not served and a server missing from the image are
 * deterministic; a failed boot (another tab holds the disk, a transient
 * download error) or a server that timed out or exited is worth retrying.
 */
export function isRetryableStartError(error: unknown): boolean {
  return !(error instanceof Error && isPermanentStartError(error));
}
