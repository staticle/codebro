/**
 * Turns the shipped clangd Emscripten build into a private-memory,
 * single-threaded one.
 *
 * The build was compiled with pthreads and a shared WebAssembly.Memory. A
 * non-cross-origin-isolated page has no SharedArrayBuffer, so shared memory
 * cannot be created there. wasm-idle, the artifact's publisher, runs the same
 * binary in that mode: the glue text is rewritten to allocate a normal memory
 * with no eager pthread pool, and the wasm memory import's limits flag is
 * cleared to match. clangd then runs its tasks synchronously (`--sync`), which
 * is what the single open buffer needs.
 *
 * When SharedArrayBuffer exists (a cross-origin-isolated page) the runtime is
 * left untouched and clangd's pthreads run for real.
 */

/**
 * Rewrites the glue source for private memory. Each replacement is checked:
 * a new clangd build with different glue must fail loudly instead of silently
 * producing a module that cannot start.
 */
export function privateMemoryGlue(source: string): string {
  const patches: [pattern: string | RegExp, replacement: string][] = [
    ['maximum:65536,shared:true', 'maximum:65536,shared:false'],
    ['var pthreadPoolSize=Math.max(navigator.hardwareConcurrency,8)', 'var pthreadPoolSize=0'],
    [/var waitAsyncPolyfilled=[^;]+;/, 'var waitAsyncPolyfilled=true;'],
  ];
  let patched = source;
  for (const [pattern, replacement] of patches) {
    const next = patched.replace(pattern, replacement);
    if (next === patched) {
      throw new Error(`The clangd glue no longer contains ${String(pattern)}; update the patches.`);
    }
    patched = next;
  }
  return patched;
}

/** Reads an unsigned LEB128 at `offset`, advancing it. */
function uleb(bytes: Uint8Array, offset: { value: number }): number {
  let result = 0;
  let shift = 0;
  for (;;) {
    const byte = bytes[offset.value++];
    result |= (byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) return result;
    shift += 7;
  }
}

/** Skips a wasm name (length-prefixed UTF-8) at `offset`. */
function skipName(bytes: Uint8Array, offset: { value: number }): void {
  const length = uleb(bytes, offset);
  offset.value += length;
}

/** Skips a limits descriptor, returning the offset of its flags byte. */
function limits(bytes: Uint8Array, offset: { value: number }): number {
  const flags = offset.value;
  const bits = uleb(bytes, offset);
  uleb(bytes, offset); // minimum
  if (bits & 0x01) uleb(bytes, offset); // maximum
  return flags;
}

/** Skips one import descriptor; a memory import returns its limits flags offset. */
function importFlags(bytes: Uint8Array, offset: { value: number }, kind: number): number | null {
  switch (kind) {
    case 0:
      uleb(bytes, offset); // function type
      return null;
    case 1:
      offset.value += 1; // element type
      limits(bytes, offset);
      return null;
    case 2:
      return limits(bytes, offset);
    case 3:
      offset.value += 2; // value type + mutability
      return null;
    case 4:
      offset.value += 1; // tag attribute
      uleb(bytes, offset);
      return null;
    default:
      throw new Error(`Unknown wasm import kind ${kind}.`);
  }
}

/**
 * Clears the shared bit of the wasm memory import's limits flags, in place.
 * The module then links against the private memory the glue allocates.
 */
export function unshareMemory(wasm: Uint8Array): void {
  const offset = { value: 8 };
  while (offset.value < wasm.length) {
    const id = wasm[offset.value++];
    const size = uleb(wasm, offset);
    const end = offset.value + size;
    if (id === 2) {
      const count = uleb(wasm, offset);
      for (let index = 0; index < count; index++) {
        skipName(wasm, offset);
        skipName(wasm, offset);
        const flags = importFlags(wasm, offset, wasm[offset.value++]);
        if (flags === null) continue;
        if ((wasm[flags] & 0x02) === 0) {
          throw new Error('The clangd wasm memory import is already unshared.');
        }
        wasm[flags] &= ~0x02;
        return;
      }
    }
    offset.value = end;
  }
  throw new Error('The clangd wasm has no memory import.');
}
