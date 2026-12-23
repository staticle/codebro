/**
 * In-memory file system helpers for the wasm clangd worker.
 *
 * clangd runs as an Emscripten module whose MEMFS is the only file system it
 * sees. The document and the C/C++ sysroot are mounted there before clangd
 * starts, the same way the in-guest server reads them from /work and /usr.
 */
import { extractTar } from '../../dap/backends/swift/tar';
import type { FsNode } from '../../dap/backends/swift/wasi';

/** The subset of Emscripten's FS the clangd runtime uses. */
export interface Memfs {
  mkdirTree(path: string): void;
  writeFile(path: string, data: string | Uint8Array): void;
  unlink(path: string): void;
  analyzePath(path: string): { exists: boolean };
}

/** Writes an in-memory tree into MEMFS. */
function mount(node: FsNode, path: string, fs: Memfs): void {
  if (node.kind === 'file') {
    fs.writeFile(path, node.data);
    return;
  }
  fs.mkdirTree(path);
  for (const [name, child] of node.entries) mount(child, `${path}/${name}`, fs);
}

/**
 * Extracts an uncompressed tar archive into MEMFS. The ustar reader is the
 * tree's shared one (the Swift frontend reads its sysroot through it too);
 * this only copies the resulting tree into clangd's file system.
 */
export function extractTarToMemfs(tar: Uint8Array, fs: Memfs): void {
  const root: FsNode = { kind: 'dir', entries: new Map() };
  extractTar(tar, root);
  mount(root, '', fs);
}

/**
 * Inflates a gzip archive, or passes bytes through when they are already
 * inflated. Vite's static middleware labels `.gz` files `Content-Encoding:
 * gzip`, so the browser may hand the client the inflated body instead of the
 * file; sniffing the magic works for both host behaviours.
 */
export async function inflate(data: Uint8Array): Promise<Uint8Array> {
  if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
  const stream = new Blob([data as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
