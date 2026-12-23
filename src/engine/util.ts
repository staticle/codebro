/** Small helpers shared by the engine modules. */

export function errorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string') return err;
  try {
    const json = JSON.stringify(err);
    if (json && json !== '{}') return json;
  } catch {
    /* not serializable */
  }
  return String(err);
}

/** Concatenates two byte chunks; the right one may be empty. */
export function concatBytes(
  left: Uint8Array<ArrayBufferLike>,
  right: Uint8Array<ArrayBufferLike>,
): Uint8Array<ArrayBufferLike> {
  if (left.length === 0) return right;
  const merged = new Uint8Array(left.length + right.length);
  merged.set(left);
  merged.set(right, left.length);
  return merged;
}

/**
 * The offset of the `\r\n\r\n` that ends a framed protocol message's header
 * block (DAP and LSP both use it), or -1 while the header is incomplete.
 */
export function headerEndOffset(buffer: Uint8Array<ArrayBufferLike>): number {
  for (let i = 0; i + 3 < buffer.length; i += 1) {
    if (buffer[i] === 13 && buffer[i + 1] === 10 && buffer[i + 2] === 13 && buffer[i + 3] === 10) {
      return i;
    }
  }
  return -1;
}
