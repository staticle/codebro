/** Small helpers shared by the VM engine modules. */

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

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * A signal that fires after `ms`. Prefers AbortSignal.timeout (which carries a
 * TimeoutError reason), with a setTimeout fallback for older engines.
 */
export function timeoutSignal(ms: number): AbortSignal {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(ms);
  }
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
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

export interface LineSplitter {
  push(text: string): void;
  flush(): void;
}

/** Splits streamed text into lines, emitting every non-empty line once. */
export function lineSplitter(emitLine: (line: string) => void): LineSplitter {
  let buffer = '';
  const takeLines = (): void => {
    for (;;) {
      const newline = buffer.indexOf('\n');
      if (newline < 0) return;
      const line = buffer.slice(0, newline).replace(/\r$/, '');
      buffer = buffer.slice(newline + 1);
      if (line.length > 0) emitLine(line);
    }
  };
  return {
    push: (text) => {
      buffer += text;
      takeLines();
    },
    flush: () => {
      takeLines();
      if (buffer.length === 0) return;
      emitLine(buffer.replace(/\r$/, ''));
      buffer = '';
    },
  };
}
