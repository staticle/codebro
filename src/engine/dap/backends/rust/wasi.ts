/**
 * WASI preview1 shim for running the Miri wasm in a debug worker.
 *
 * The shipped Miri runtime imports only `wasi_snapshot_preview1` (30
 * functions), so the debugger owns a small in-memory implementation instead of
 * embedding a WASI polyfill: preopened directories (the Rust sysroot, the
 * workspace holding the source, /tmp), regular files, and stdio.
 *
 * Two hooks make it a debugger:
 * - stdout/stderr writes are forwarded as text, so program output and the
 *   instrumented source's probe markers reach the backend;
 * - a stdin read asks `readStdin` what to hand the guest, which is where a
 *   probe blocks the wasm inside `fd_read` while the DAP shell serves
 *   requests from the shared mailbox.
 */

/** A file or directory in one of the guest's in-memory file systems. */
type FsNode =
  | { kind: 'dir'; entries: Map<string, FsNode> }
  | { kind: 'file'; data: Uint8Array };

interface WasiPreopen {
  /** Path the guest sees, e.g. `/sysroot`. */
  path: string;
  tree: FsNode;
}

interface WasiOptions {
  args: string[];
  env?: Record<string, string>;
  /** Directories exposed to the guest, in fd order after stdio (3, 4, …). */
  preopens: WasiPreopen[];
  /** Receives decoded stdout/stderr writes, chunk by chunk. */
  onStdout(text: string): void;
  onStderr(text: string): void;
  /**
   * Serves one stdin read. Returning '' means end of file. Called from
   * inside the wasm, so it may block (that is how a probe stops the program).
   */
  readStdin(): string;
}

/** Thrown by `proc_exit`, caught by `start`. */
class WasiExit extends Error {
  constructor(readonly code: number) {
    super(`WASI process exited with code ${code}`);
    this.name = 'WasiExit';
  }
}

/* --------------------------------- errnos --------------------------------- */

const SUCCESS = 0;
const BADF = 8;
const EXIST = 20;
const INVAL = 28;
const ISDIR = 31;
const NOENT = 44;
const NOSYS = 52;
const NOTDIR = 54;
const NOTEMPTY = 55;

/* -------------------------------- filetypes ------------------------------- */

const FILETYPE_DIRECTORY = 3;
const FILETYPE_REGULAR_FILE = 4;
const FILETYPE_CHARACTER_DEVICE = 2;

/** A directory node of the in-memory file system. */
type DirectoryNode = Extract<FsNode, { kind: 'dir' }>;

interface FileHandle {
  kind: 'file';
  node: Extract<FsNode, { kind: 'file' }>;
  position: number;
  append: boolean;
}

interface DirHandle {
  kind: 'dir';
  node: DirectoryNode;
  /** Guest path of the preopen ('' for fds opened inside the tree). */
  preopenPath: string;
}

type Handle = FileHandle | DirHandle;

/** One entry of a preopened or opened directory. */
interface DirEntry {
  name: string;
  node: FsNode;
}

/* ------------------------------ node helpers ------------------------------ */

export function directory(entries: Map<string, FsNode> = new Map()): FsNode {
  return { kind: 'dir', entries };
}

/** Joins byte chunks into one buffer. */
function concat(chunks: Uint8Array[]): Uint8Array {
  if (chunks.length === 1) return chunks[0];
  const merged = new Uint8Array(chunks.reduce((total, chunk) => total + chunk.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

/** Builds a directory tree from flat `path -> bytes` entries. */
export function treeFromFiles(files: Map<string, Uint8Array>): FsNode {
  const root: DirectoryNode = { kind: 'dir', entries: new Map() };
  for (const [path, data] of files) {
    const parts = path.split('/').filter(Boolean);
    let current = root;
    for (let index = 0; index < parts.length - 1; index++) {
      const part = parts[index];
      const next = current.entries.get(part);
      if (next?.kind === 'dir') {
        current = next;
      } else {
        const created: DirectoryNode = { kind: 'dir', entries: new Map() };
        current.entries.set(part, created);
        current = created;
      }
    }
    const name = parts[parts.length - 1];
    if (name) current.entries.set(name, { kind: 'file', data });
  }
  return root;
}

/* ---------------------------------- shim ---------------------------------- */

export class WasiShim {
  private readonly options: WasiOptions;
  private readonly handles = new Map<number, Handle>();
  /** Preopens in fd order, for `fd_prestat_get`. */
  private readonly preopens = new Map<number, string>();
  private nextFd = 100;
  private memory: WebAssembly.Memory | null = null;

  constructor(options: WasiOptions) {
    this.options = options;
    let fd = 3;
    for (const preopen of options.preopens) {
      this.handles.set(fd, {
        kind: 'dir',
        node: preopen.tree as DirectoryNode,
        preopenPath: preopen.path,
      });
      this.preopens.set(fd, preopen.path);
      fd += 1;
    }
  }

  /** The import object the Miri instance is instantiated with. */
  get imports(): WebAssembly.Imports {
    return {
      wasi_snapshot_preview1: {
        args_get: (argv: number, argvBuf: number) => this.argsGet(argv, argvBuf),
        args_sizes_get: (count: number, size: number) => this.argsSizesGet(count, size),
        environ_get: (environ: number, buf: number) => this.environGet(environ, buf),
        environ_sizes_get: (count: number, size: number) => this.environSizesGet(count, size),
        clock_time_get: (id: number, precision: bigint, out: number) =>
          this.clockTimeGet(id, precision, out),
        fd_close: (fd: number) => this.fdClose(fd),
        fd_datasync: (fd: number) => this.fdDatasync(fd),
        fd_fdstat_get: (fd: number, out: number) => this.fdFdstatGet(fd, out),
        fd_filestat_get: (fd: number, out: number) => this.fdFilestatGet(fd, out),
        fd_filestat_set_size: (fd: number, size: bigint) => this.fdFilestatSetSize(fd, size),
        fd_prestat_get: (fd: number, out: number) => this.fdPrestatGet(fd, out),
        fd_prestat_dir_name: (fd: number, path: number, pathLen: number) =>
          this.fdPrestatDirName(fd, path, pathLen),
        fd_read: (fd: number, iovs: number, iovsLen: number, nread: number) =>
          this.fdRead(fd, iovs, iovsLen, nread),
        fd_readdir: (fd: number, buf: number, bufLen: number, cookie: bigint, used: number) =>
          this.fdReaddir(fd, buf, bufLen, cookie, used),
        fd_seek: (fd: number, offset: bigint, whence: number, newOffset: number) =>
          this.fdSeek(fd, offset, whence, newOffset),
        fd_sync: (fd: number) => this.fdSync(fd),
        fd_write: (fd: number, iovs: number, iovsLen: number, nwritten: number) =>
          this.fdWrite(fd, iovs, iovsLen, nwritten),
        path_create_directory: (fd: number, path: number, pathLen: number) =>
          this.pathCreateDirectory(fd, path, pathLen),
        path_filestat_get: (
          fd: number,
          flags: number,
          path: number,
          pathLen: number,
          out: number,
        ) => this.pathFilestatGet(fd, flags, path, pathLen, out),
        path_link: (
          oldFd: number,
          oldFlags: number,
          oldPath: number,
          oldLen: number,
          newFd: number,
          newPath: number,
          newLen: number,
        ) => this.pathLink(oldFd, oldFlags, oldPath, oldLen, newFd, newPath, newLen),
        path_open: (
          fd: number,
          dirflags: number,
          path: number,
          pathLen: number,
          oflags: number,
          rightsBase: bigint,
          rightsInheriting: bigint,
          fdflags: number,
          opened: number,
        ) =>
          this.pathOpen(
            fd,
            dirflags,
            path,
            pathLen,
            oflags,
            rightsBase,
            rightsInheriting,
            fdflags,
            opened,
          ),
        path_readlink: (
          fd: number,
          path: number,
          pathLen: number,
          buf: number,
          bufLen: number,
          used: number,
        ) => this.pathReadlink(fd, path, pathLen, buf, bufLen, used),
        path_remove_directory: (fd: number, path: number, pathLen: number) =>
          this.pathRemoveDirectory(fd, path, pathLen),
        path_rename: (
          oldFd: number,
          oldPath: number,
          oldLen: number,
          newFd: number,
          newPath: number,
          newLen: number,
        ) => this.pathRename(oldFd, oldPath, oldLen, newFd, newPath, newLen),
        path_symlink: (
          oldPath: number,
          oldLen: number,
          fd: number,
          newPath: number,
          newLen: number,
        ) => this.pathSymlink(oldPath, oldLen, fd, newPath, newLen),
        path_unlink_file: (fd: number, path: number, pathLen: number) =>
          this.pathUnlinkFile(fd, path, pathLen),
        poll_oneoff: (input: number, output: number, count: number, events: number) =>
          this.pollOneoff(input, output, count, events),
        proc_exit: (code: number) => {
          throw new WasiExit(code);
        },
        random_get: (buf: number, len: number) => this.randomGet(buf, len),
        sched_yield: () => SUCCESS,
      },
    };
  }

  /** Binds the instantiated module (memory is only available then). */
  attach(instance: WebAssembly.Instance): void {
    this.memory = instance.exports.memory as WebAssembly.Memory;
  }

  /** Runs `_start`; returns the exit code (0 when it returns normally). */
  start(instance: WebAssembly.Instance): number {
    this.attach(instance);
    const start = instance.exports._start as () => void;
    try {
      start();
      return 0;
    } catch (error) {
      if (error instanceof WasiExit) return error.code;
      throw error;
    }
  }

  /* ----------------------------- memory views ----------------------------- */

  private get memoryBuffer(): ArrayBuffer {
    if (!this.memory) throw new Error('The WASI memory is not attached');
    return this.memory.buffer;
  }

  private get view(): DataView {
    return new DataView(this.memoryBuffer);
  }

  private get bytes(): Uint8Array {
    return new Uint8Array(this.memoryBuffer);
  }

  private u32(ptr: number): number {
    return this.view.getUint32(ptr, true);
  }

  private writeU32(ptr: number, value: number): void {
    this.view.setUint32(ptr, value, true);
  }

  private writeU64(ptr: number, value: bigint): void {
    this.view.setBigUint64(ptr, value, true);
  }

  private writeU16(ptr: number, value: number): void {
    this.view.setUint16(ptr, value, true);
  }

  private writeU8(ptr: number, value: number): void {
    this.view.setUint8(ptr, value);
  }

  /** Reads a guest string of `length` bytes at `ptr`. */
  private string(ptr: number, length: number): string {
    return new TextDecoder().decode(this.bytes.subarray(ptr, ptr + length));
  }

  /** Writes `text` at `ptr` and returns its byte length. */
  private writeString(ptr: number, text: string): number {
    const encoded = new TextEncoder().encode(text);
    this.bytes.set(encoded, ptr);
    return encoded.length;
  }

  /* ------------------------------ arguments ------------------------------- */

  private argsSizesGet(countPtr: number, sizePtr: number): number {
    this.writeU32(countPtr, this.options.args.length);
    this.writeU32(
      sizePtr,
      this.options.args.reduce((total, arg) => total + new TextEncoder().encode(arg).length + 1, 0),
    );
    return SUCCESS;
  }

  private argsGet(argvPtr: number, argvBufPtr: number): number {
    let cursor = argvBufPtr;
    this.options.args.forEach((arg, index) => {
      this.writeU32(argvPtr + index * 4, cursor);
      cursor += this.writeString(cursor, arg) + 1;
    });
    return SUCCESS;
  }

  private environment(): [string, string][] {
    return Object.entries(this.options.env ?? {});
  }

  private environSizesGet(countPtr: number, sizePtr: number): number {
    const entries = this.environment();
    this.writeU32(countPtr, entries.length);
    this.writeU32(
      sizePtr,
      entries.reduce(
        (total, [key, value]) => total + new TextEncoder().encode(`${key}=${value}`).length + 1,
        0,
      ),
    );
    return SUCCESS;
  }

  private environGet(environPtr: number, bufPtr: number): number {
    let cursor = bufPtr;
    this.environment().forEach(([key, value], index) => {
      this.writeU32(environPtr + index * 4, cursor);
      cursor += this.writeString(cursor, `${key}=${value}`) + 1;
    });
    return SUCCESS;
  }

  /* --------------------------------- clock -------------------------------- */

  private clockTimeGet(_id: number, _precision: bigint, out: number): number {
    this.writeU64(out, BigInt(Math.round(performance.now() * 1_000_000)));
    return SUCCESS;
  }

  /* ------------------------------- stdio fds ------------------------------ */

  private fdWrite(fd: number, iovs: number, iovsLen: number, nwritten: number): number {
    const chunks: Uint8Array[] = [];
    let written = 0;
    for (let index = 0; index < iovsLen; index++) {
      const base = this.u32(iovs + index * 8);
      const length = this.u32(iovs + index * 8 + 4);
      chunks.push(this.bytes.slice(base, base + length));
      written += length;
    }
    const bytes = concat(chunks);
    if (fd === 1) {
      this.options.onStdout(new TextDecoder().decode(bytes));
    } else if (fd === 2) {
      this.options.onStderr(new TextDecoder().decode(bytes));
    } else if (!this.writeFile(fd, bytes)) {
      return BADF;
    }
    this.writeU32(nwritten, written);
    return SUCCESS;
  }

  /** Appends or overwrites at the handle's position; false for a non-file. */
  private writeFile(fd: number, bytes: Uint8Array): boolean {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return false;
    const position = handle.append ? handle.node.data.length : handle.position;
    const end = position + bytes.length;
    if (end > handle.node.data.length) {
      const grown = new Uint8Array(end);
      grown.set(handle.node.data);
      handle.node.data = grown;
    }
    handle.node.data.set(bytes, position);
    handle.position = end;
    return true;
  }

  private fdRead(fd: number, iovs: number, iovsLen: number, nread: number): number {
    if (fd !== 0) {
      const handle = this.handles.get(fd);
      if (!handle || handle.kind !== 'file') return BADF;
      const remaining = handle.node.data.length - handle.position;
      let total = 0;
      for (let index = 0; index < iovsLen && total < remaining; index++) {
        const base = this.u32(iovs + index * 8);
        const length = Math.min(this.u32(iovs + index * 8 + 4), remaining - total);
        this.bytes.set(
          handle.node.data.subarray(handle.position + total, handle.position + total + length),
          base,
        );
        total += length;
      }
      handle.position += total;
      this.writeU32(nread, total);
      return SUCCESS;
    }
    const text = this.options.readStdin();
    const encoded = new TextEncoder().encode(text);
    let offset = 0;
    for (let index = 0; index < iovsLen && offset < encoded.length; index++) {
      const base = this.u32(iovs + index * 8);
      const length = Math.min(this.u32(iovs + index * 8 + 4), encoded.length - offset);
      this.bytes.set(encoded.subarray(offset, offset + length), base);
      offset += length;
    }
    this.writeU32(nread, offset);
    return SUCCESS;
  }

  private fdFdstatGet(fd: number, out: number): number {
    const type = this.handleType(fd);
    if (type === null) return BADF;
    this.writeU8(out, type);
    this.writeU16(out + 2, 0);
    this.writeU64(out + 8, 0xffffffffffffffffn);
    this.writeU64(out + 16, 0xffffffffffffffffn);
    return SUCCESS;
  }

  private handleType(fd: number): number | null {
    if (fd === 0 || fd === 1 || fd === 2) return FILETYPE_CHARACTER_DEVICE;
    const handle = this.handles.get(fd);
    if (!handle) return null;
    return handle.kind === 'dir' ? FILETYPE_DIRECTORY : FILETYPE_REGULAR_FILE;
  }

  private fdFilestatGet(fd: number, out: number): number {
    const type = this.handleType(fd);
    if (type === null) return BADF;
    const handle = this.handles.get(fd);
    const size = handle?.kind === 'file' ? BigInt(handle.node.data.length) : 0n;
    this.writeFilestat(out, type, size);
    return SUCCESS;
  }

  private writeFilestat(out: number, type: number, size: bigint): void {
    this.writeU64(out, 0n);
    this.writeU64(out + 8, 1n);
    this.writeU8(out + 16, type);
    this.writeU64(out + 24, 1n);
    this.writeU64(out + 32, size);
    this.writeU64(out + 40, 0n);
    this.writeU64(out + 48, 0n);
    this.writeU64(out + 56, 0n);
  }

  private fdFilestatSetSize(fd: number, size: bigint): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    const target = Number(size);
    const next = new Uint8Array(target);
    next.set(handle.node.data.subarray(0, Math.min(target, handle.node.data.length)));
    handle.node.data = next;
    return SUCCESS;
  }

  private fdClose(fd: number): number {
    if (fd <= 2) return SUCCESS;
    return this.handles.delete(fd) ? SUCCESS : BADF;
  }

  private fdDatasync(_fd: number): number {
    return SUCCESS;
  }

  private fdSync(_fd: number): number {
    return SUCCESS;
  }

  private fdPrestatGet(fd: number, out: number): number {
    const path = this.preopens.get(fd);
    if (path === undefined) return BADF;
    this.writeU8(out, 0);
    this.writeU32(out + 4, new TextEncoder().encode(path).length);
    return SUCCESS;
  }

  private fdPrestatDirName(fd: number, pathPtr: number, pathLen: number): number {
    const path = this.preopens.get(fd);
    if (path === undefined) return BADF;
    const encoded = new TextEncoder().encode(path);
    this.bytes.set(encoded.subarray(0, pathLen), pathPtr);
    return SUCCESS;
  }

  private fdSeek(fd: number, offset: bigint, whence: number, newOffset: number): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    const base = whence === 0 ? 0 : whence === 1 ? handle.position : handle.node.data.length;
    const position = base + Number(offset);
    if (position < 0) return INVAL;
    handle.position = position;
    this.writeU64(newOffset, BigInt(position));
    return SUCCESS;
  }

  private fdReaddir(
    fd: number,
    buf: number,
    bufLen: number,
    cookie: bigint,
    usedPtr: number,
  ): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'dir') return NOTDIR;
    const entries: DirEntry[] = [...handle.node.entries].map(([name, node]) => ({ name, node }));
    let written = 0;
    let index = Number(cookie);
    while (index < entries.length) {
      const entry = entries[index];
      const name = new TextEncoder().encode(entry.name);
      const record = 24 + name.length;
      if (written + record > bufLen) break;
      const at = buf + written;
      this.writeU64(at, BigInt(index + 1));
      this.writeU64(at + 8, BigInt(index + 1));
      this.writeU32(at + 16, name.length);
      this.writeU8(at + 20, entry.node.kind === 'dir' ? FILETYPE_DIRECTORY : FILETYPE_REGULAR_FILE);
      this.bytes.set(name, at + 24);
      written += record;
      index += 1;
    }
    this.writeU32(usedPtr, written);
    return SUCCESS;
  }

  /* ------------------------------ path access ----------------------------- */

  private rootOf(fd: number): DirHandle | null {
    const handle = this.handles.get(fd);
    return handle && handle.kind === 'dir' ? handle : null;
  }

  /** Resolves a guest path under a directory handle. */
  private resolve(fd: number, path: string): FsNode | null {
    const root = this.rootOf(fd);
    if (!root) return null;
    let node: FsNode = root.node;
    for (const part of path.split('/')) {
      if (!part || part === '.') continue;
      if (node.kind !== 'dir') return null;
      const next: FsNode | undefined = node.entries.get(part);
      if (!next) return null;
      node = next;
    }
    return node;
  }

  /** Resolves the parent directory of a path and the final name. */
  private resolveParent(fd: number, path: string): { parent: DirectoryNode; name: string } | null {
    const parts = path.split('/').filter((part) => part && part !== '.');
    const name = parts.pop();
    if (!name) return null;
    const root = this.rootOf(fd);
    if (!root) return null;
    let node: FsNode = root.node;
    for (const part of parts) {
      if (node.kind !== 'dir') return null;
      const next: FsNode | undefined = node.entries.get(part);
      if (!next) return null;
      node = next;
    }
    return node.kind === 'dir' ? { parent: node, name } : null;
  }

  private pathCreateDirectory(fd: number, pathPtr: number, pathLen: number): number {
    const path = this.string(pathPtr, pathLen);
    const resolved = this.resolveParent(fd, path);
    if (!resolved) return NOENT;
    if (resolved.parent.entries.has(resolved.name)) return EXIST;
    resolved.parent.entries.set(resolved.name, directory());
    return SUCCESS;
  }

  private pathFilestatGet(
    fd: number,
    _flags: number,
    pathPtr: number,
    pathLen: number,
    out: number,
  ): number {
    const node = this.resolve(fd, this.string(pathPtr, pathLen));
    if (!node) return NOENT;
    this.writeFilestat(
      out,
      node.kind === 'dir' ? FILETYPE_DIRECTORY : FILETYPE_REGULAR_FILE,
      node.kind === 'file' ? BigInt(node.data.length) : 0n,
    );
    return SUCCESS;
  }

  private pathLink(
    _oldFd: number,
    _oldFlags: number,
    _oldPath: number,
    _oldLen: number,
    _newFd: number,
    _newPath: number,
    _newLen: number,
  ): number {
    return NOSYS;
  }

  private pathOpen(
    fd: number,
    _dirflags: number,
    pathPtr: number,
    pathLen: number,
    oflags: number,
    _rightsBase: bigint,
    _rightsInheriting: bigint,
    fdflags: number,
    openedPtr: number,
  ): number {
    const path = this.string(pathPtr, pathLen);
    const create = (oflags & 1) !== 0;
    const exclusive = (oflags & 4) !== 0;
    const truncate = (oflags & 8) !== 0;
    const append = (fdflags & 1) !== 0;
    const existing = this.resolve(fd, path);
    if (existing?.kind === 'dir') {
      this.writeU32(openedPtr, this.openHandle({ kind: 'dir', node: existing, preopenPath: '' }));
      return SUCCESS;
    }
    if (existing?.kind === 'file') {
      if (exclusive && create) return EXIST;
      if (truncate) existing.data = new Uint8Array(0);
      this.writeU32(
        openedPtr,
        this.openHandle({
          kind: 'file',
          node: existing,
          position: append ? existing.data.length : 0,
          append,
        }),
      );
      return SUCCESS;
    }
    if (!create) return NOENT;
    const resolved = this.resolveParent(fd, path);
    if (!resolved) return NOENT;
    const node: Extract<FsNode, { kind: 'file' }> = { kind: 'file', data: new Uint8Array(0) };
    resolved.parent.entries.set(resolved.name, node);
    this.writeU32(openedPtr, this.openHandle({ kind: 'file', node, position: 0, append }));
    return SUCCESS;
  }

  /** Registers a handle under a fresh fd. */
  private openHandle(handle: Handle): number {
    const fd = this.nextFd++;
    this.handles.set(fd, handle);
    return fd;
  }

  private pathReadlink(
    _fd: number,
    _pathPtr: number,
    _pathLen: number,
    _buf: number,
    _bufLen: number,
    _used: number,
  ): number {
    return INVAL;
  }

  /** Resolves a path together with its parent directory, for removals. */
  private locatable(
    fd: number,
    path: string,
  ): { node: FsNode; parent: DirectoryNode; name: string } | null {
    const node = this.resolve(fd, path);
    const resolved = this.resolveParent(fd, path);
    return node && resolved ? { node, ...resolved } : null;
  }

  private pathRemoveDirectory(fd: number, pathPtr: number, pathLen: number): number {
    const target = this.locatable(fd, this.string(pathPtr, pathLen));
    if (!target) return NOENT;
    if (target.node.kind !== 'dir') return NOTDIR;
    if (target.node.entries.size > 0) return NOTEMPTY;
    target.parent.entries.delete(target.name);
    return SUCCESS;
  }

  private pathRename(
    oldFd: number,
    oldPathPtr: number,
    oldLen: number,
    newFd: number,
    newPathPtr: number,
    newLen: number,
  ): number {
    const oldPath = this.string(oldPathPtr, oldLen);
    const newPath = this.string(newPathPtr, newLen);
    const node = this.resolve(oldFd, oldPath);
    if (!node) return NOENT;
    const from = this.resolveParent(oldFd, oldPath);
    const to = this.resolveParent(newFd, newPath);
    if (!from || !to) return NOENT;
    from.parent.entries.delete(from.name);
    to.parent.entries.set(to.name, node);
    return SUCCESS;
  }

  private pathSymlink(
    _oldPath: number,
    _oldLen: number,
    _fd: number,
    _newPath: number,
    _newLen: number,
  ): number {
    return NOSYS;
  }

  private pathUnlinkFile(fd: number, pathPtr: number, pathLen: number): number {
    const target = this.locatable(fd, this.string(pathPtr, pathLen));
    if (!target) return NOENT;
    if (target.node.kind === 'dir') return ISDIR;
    target.parent.entries.delete(target.name);
    return SUCCESS;
  }

  /* -------------------------------- polling ------------------------------- */

  private pollOneoff(input: number, output: number, count: number, eventsPtr: number): number {
    let events = 0;
    for (let index = 0; index < count; index++) {
      const subscription = input + index * 48;
      const userdata = this.view.getBigUint64(subscription, true);
      const type = this.view.getUint8(subscription + 8);
      const event = output + events * 32;
      this.writeU64(event, userdata);
      this.writeU16(event + 8, SUCCESS);
      this.writeU8(event + 10, type);
      events += 1;
    }
    this.writeU32(eventsPtr, events);
    return SUCCESS;
  }

  /* -------------------------------- random -------------------------------- */

  private randomGet(buf: number, len: number): number {
    const target = this.bytes.subarray(buf, buf + len);
    for (let offset = 0; offset < target.length; offset += 0x10000) {
      crypto.getRandomValues(target.subarray(offset, Math.min(offset + 0x10000, target.length)));
    }
    return SUCCESS;
  }
}
