/**
 * WASI preview1 shim for the Swift wasm toolchain and its programs.
 *
 * The Swift frontend, the linker and the linked program all import
 * `wasi_snapshot_preview1`, and a browser worker has no WASI host. This shim
 * implements the subset those modules use over an in-memory file tree:
 * preopened directories, regular files with read/write/seek, directory
 * listings, stdio, args, environment, clocks and randomness.
 *
 * The toolchain image is mounted read-only in spirit: nothing prevents writes,
 * but the runtime mounts the extracted sysroot tree and only ever writes under
 * /build. Program stdout/stderr are forwarded to the backend's DAP output.
 */

/** A node in the guest's in-memory file system. */
export type FsNode =
  | { kind: 'dir'; entries: Map<string, FsNode> }
  | { kind: 'file'; data: Uint8Array };

type DirNode = Extract<FsNode, { kind: 'dir' }>;
type FileNode = Extract<FsNode, { kind: 'file' }>;

interface WasiPreopen {
  /** Path the guest sees, e.g. `/sysroot`. */
  path: string;
  tree: FsNode;
}

interface WasiOptions {
  args: string[];
  env?: Record<string, string>;
  preopens: WasiPreopen[];
  onStdout(text: string): void;
  onStderr(text: string): void;
  /** Serves one stdin read; '' is end of file. */
  readStdin?(): string;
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
const NOTDIR = 54;
const NOTEMPTY = 55;
const NOTSUP = 58;

/* -------------------------------- filetypes ------------------------------- */

const FILETYPE_CHARACTER_DEVICE = 2;
const FILETYPE_DIRECTORY = 3;
const FILETYPE_REGULAR_FILE = 4;

/* ------------------------------ node helpers ------------------------------ */

export function directory(entries: Map<string, FsNode> = new Map()): DirNode {
  return { kind: 'dir', entries };
}

function file(data: Uint8Array): FileNode {
  return { kind: 'file', data };
}

/** Normalizes a guest path into components, resolving '.' and '..'. */
function parts(path: string): string[] {
  const out: string[] = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return out;
}

/**
 * Stable inode numbers per file-system node. Tools (LLVM's directory walker)
 * deduplicate visited paths by (device, inode), so two directories must never
 * share one.
 */
let nextInode = 1n;
const inodes = new WeakMap<object, bigint>();

function inodeOf(node: FsNode): bigint {
  let inode = inodes.get(node);
  if (inode === undefined) {
    inode = nextInode++;
    inodes.set(node, inode);
  }
  return inode;
}

/** Resolves `path` under `root`; returns null when it does not exist. */
function resolveNode(root: DirNode, path: string): FsNode | null {
  let node: FsNode = root;
  for (const part of parts(path)) {
    if (node.kind !== 'dir') return null;
    const next: FsNode | undefined = node.entries.get(part);
    if (!next) return null;
    node = next;
  }
  return node;
}

/** Creates (or returns) the directory at `path` under `root`. */
export function ensureDirectory(root: DirNode, path: string): DirNode {
  let node = root;
  for (const part of parts(path)) {
    const next = node.entries.get(part);
    if (next?.kind === 'dir') {
      node = next;
    } else {
      const created = directory();
      node.entries.set(part, created);
      node = created;
    }
  }
  return node;
}

/** Writes `data` at `path` under `root`, creating parent directories. */
export function writeNode(root: DirNode, path: string, data: Uint8Array): void {
  const components = parts(path);
  const name = components.pop();
  if (!name) return;
  ensureDirectory(root, components.join('/')).entries.set(name, file(data));
}

/** Reads a file's bytes from `root`, or null when absent. */
export function readNode(root: DirNode, path: string): Uint8Array | null {
  const node = resolveNode(root, path);
  return node?.kind === 'file' ? node.data : null;
}

/* --------------------------------- shim ---------------------------------- */

interface FileHandle {
  kind: 'file';
  node: FileNode;
  position: number;
  append: boolean;
  readonly: boolean;
}

interface DirHandle {
  kind: 'dir';
  node: DirNode;
  /** Guest path of a preopen, or null for a directory opened inside the tree. */
  preopenPath: string | null;
}

interface StdioHandle {
  kind: 'stdio';
  fd: number;
}

type Handle = FileHandle | DirHandle | StdioHandle;

/** The open flags a guest passes to `path_open`. */
interface OpenOptions {
  create: boolean;
  directoryOnly: boolean;
  exclusive: boolean;
  truncate: boolean;
  append: boolean;
}

export class WasiShim {
  private readonly options: WasiOptions;
  private readonly handles = new Map<number, Handle>();
  private readonly preopens = new Map<number, string>();
  private readonly textDecoder = new TextDecoder();
  private readonly textEncoder = new TextEncoder();
  private nextFd: number;
  private memory: WebAssembly.Memory | null = null;

  constructor(options: WasiOptions) {
    this.options = options;
    let fd = 3;
    for (const preopen of options.preopens) {
      this.handles.set(fd, {
        kind: 'dir',
        node: preopen.tree as DirNode,
        preopenPath: preopen.path,
      });
      this.preopens.set(fd, preopen.path);
      fd += 1;
    }
    this.nextFd = fd;
  }

  /** The raw `wasi_snapshot_preview1` import object. */
  get wasiImport(): Record<string, (...args: never[]) => number> {
    const shim = this;
    return {
      args_get: (...args: number[]) => shim.argsGet(args[0], args[1]),
      args_sizes_get: (...args: number[]) => shim.argsSizesGet(args[0], args[1]),
      environ_get: (...args: number[]) => shim.environGet(args[0], args[1]),
      environ_sizes_get: (...args: number[]) => shim.environSizesGet(args[0], args[1]),
      clock_res_get: (...args: number[]) => shim.clockResGet(args[0], args[1]),
      clock_time_get: (...args: [number, bigint, number]) =>
        shim.clockTimeGet(args[0], args[2]),
      fd_advise: (...args: number[]) => shim.fdExists(args[0]),
      fd_allocate: (...args: [number, bigint, bigint]) => shim.fdAllocate(args[0], args[1], args[2]),
      fd_close: (...args: number[]) => shim.fdClose(args[0]),
      fd_datasync: (...args: number[]) => shim.fdDatasync(args[0]),
      fd_fdstat_get: (...args: number[]) => shim.fdFdstatGet(args[0], args[1]),
      fd_fdstat_set_flags: (...args: number[]) => shim.fdFdstatSetFlags(args[0], args[1]),
      fd_fdstat_set_rights: (...args: [number, bigint, bigint]) => shim.fdExists(args[0]),
      fd_filestat_get: (...args: number[]) => shim.fdFilestatGet(args[0], args[1]),
      fd_filestat_set_size: (...args: [number, bigint]) => shim.fdFilestatSetSize(args[0], args[1]),
      fd_filestat_set_times: (...args: number[]) => shim.fdExists(args[0]),
      fd_pread: (...args: [number, number, number, bigint, number]) =>
        shim.fdPread(args[0], args[1], args[2], args[3], args[4]),
      fd_prestat_get: (...args: number[]) => shim.fdPrestatGet(args[0], args[1]),
      fd_prestat_dir_name: (...args: number[]) => shim.fdPrestatDirName(args[0], args[1], args[2]),
      fd_pwrite: (...args: [number, number, number, bigint, number]) =>
        shim.fdPwrite(args[0], args[1], args[2], args[3], args[4]),
      fd_read: (...args: number[]) => shim.fdRead(args[0], args[1], args[2], args[3]),
      fd_readdir: (...args: [number, number, number, bigint, number]) =>
        shim.fdReaddir(args[0], args[1], args[2], args[3], args[4]),
      fd_renumber: (...args: number[]) => shim.fdRenumber(args[0], args[1]),
      fd_seek: (...args: [number, bigint, number, number]) =>
        shim.fdSeek(args[0], args[1], args[2], args[3]),
      fd_sync: (...args: number[]) => shim.fdDatasync(args[0]),
      fd_tell: (...args: number[]) => shim.fdTell(args[0], args[1]),
      fd_write: (...args: number[]) => shim.fdWrite(args[0], args[1], args[2], args[3]),
      path_create_directory: (...args: number[]) => shim.pathCreateDirectory(args[0], args[1], args[2]),
      path_filestat_get: (...args: number[]) =>
        shim.pathFilestatGet(args[0], args[1], args[2], args[3], args[4]),
      path_filestat_set_times: (...args: number[]) => shim.pathExists(args[0], args[1], args[2]),
      path_link: (...args: number[]) =>
        shim.pathLink(args[0], args[1], args[2], args[3], args[4], args[5], args[6]),
      path_open: (...args: number[]) =>
        shim.pathOpen(
          args[0], args[1], args[2], args[3], args[4], args[5] as unknown as bigint,
          args[6] as unknown as bigint, args[7], args[8],
        ),
      path_readlink: (...args: number[]) =>
        shim.pathReadlink(args[0], args[1], args[2], args[3], args[4], args[5]),
      path_remove_directory: (...args: number[]) =>
        shim.pathRemoveDirectory(args[0], args[1], args[2]),
      path_rename: (...args: number[]) =>
        shim.pathRename(args[0], args[1], args[2], args[3], args[4], args[5]),
      path_symlink: (...args: number[]) => shim.pathSymlink(args[0], args[1], args[2], args[3], args[4]),
      path_unlink_file: (...args: number[]) => shim.pathUnlinkFile(args[0], args[1], args[2]),
      poll_oneoff: (...args: number[]) => shim.pollOneoff(args[0], args[1], args[2], args[3]),
      proc_exit: (...args: number[]) => {
        throw new WasiExit(args[0]);
      },
      proc_raise: (...args: number[]) => {
        throw new WasiExit(128 + args[0]);
      },
      random_get: (...args: number[]) => shim.randomGet(args[0], args[1]),
      sched_yield: () => SUCCESS,
      sock_accept: () => NOTSUP,
      sock_recv: () => NOTSUP,
      sock_send: () => NOTSUP,
      sock_shutdown: () => NOTSUP,
    } as Record<string, (...args: never[]) => number>;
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

  private get buffer(): ArrayBuffer {
    if (!this.memory) throw new Error('The WASI memory is not attached');
    return this.memory.buffer;
  }

  private get view(): DataView {
    return new DataView(this.buffer);
  }

  private get bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  private u32(ptr: number): number {
    return this.view.getUint32(ptr, true);
  }

  private writeU32(ptr: number, value: number): void {
    this.view.setUint32(ptr, value, true);
  }

  private writeU64(ptr: number, value: bigint): void {
    this.view.setBigUint64(ptr, BigInt.asUintN(64, value), true);
  }

  private writeU16(ptr: number, value: number): void {
    this.view.setUint16(ptr, value, true);
  }

  private writeU8(ptr: number, value: number): void {
    this.view.setUint8(ptr, value);
  }

  private string(ptr: number, length: number): string {
    return this.textDecoder.decode(this.bytes.subarray(ptr, ptr + length));
  }

  private writeString(ptr: number, text: string): number {
    const encoded = this.textEncoder.encode(text);
    this.bytes.set(encoded, ptr);
    return encoded.length;
  }

  /* ------------------------------- arguments ------------------------------ */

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
      const length = this.writeString(cursor, arg);
      this.writeU8(cursor + length, 0);
      cursor += length + 1;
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
      const entry = `${key}=${value}`;
      const length = this.writeString(cursor, entry);
      this.writeU8(cursor + length, 0);
      cursor += length + 1;
    });
    return SUCCESS;
  }

  /* --------------------------------- clock -------------------------------- */

  private clockResGet(_id: number, out: number): number {
    this.writeU64(out, 1_000_000n);
    return SUCCESS;
  }

  private clockTimeGet(id: number, out: number): number {
    const nanos =
      id === 0
        ? BigInt(Date.now()) * 1_000_000n
        : BigInt(Math.round(performance.now() * 1_000_000));
    this.writeU64(out, nanos);
    return SUCCESS;
  }

  /* ---------------------------------- fds --------------------------------- */

  private fdExists(fd: number): number {
    if (fd <= 2) return SUCCESS;
    return this.handles.has(fd) ? SUCCESS : BADF;
  }

  private fdClose(fd: number): number {
    if (fd <= 2) return SUCCESS;
    return this.handles.delete(fd) ? SUCCESS : BADF;
  }

  private fdDatasync(fd: number): number {
    return this.fdExists(fd);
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
    if (fd <= 2) return FILETYPE_CHARACTER_DEVICE;
    const handle = this.handles.get(fd);
    if (!handle) return null;
    if (handle.kind === 'dir') return FILETYPE_DIRECTORY;
    if (handle.kind === 'file') return FILETYPE_REGULAR_FILE;
    return FILETYPE_CHARACTER_DEVICE;
  }

  private fdFdstatSetFlags(fd: number, flags: number): number {
    const handle = this.handles.get(fd);
    if (!handle) return this.fdExists(fd) === SUCCESS ? SUCCESS : BADF;
    if (handle.kind === 'file') handle.append = (flags & 1) !== 0;
    return SUCCESS;
  }

  private fdFilestatGet(fd: number, out: number): number {
    const type = this.handleType(fd);
    if (type === null) return BADF;
    const handle = this.handles.get(fd);
    const size = handle?.kind === 'file' ? BigInt(handle.node.data.length) : 0n;
    const inode = handle && 'node' in handle ? inodeOf(handle.node) : 1n;
    this.writeFilestat(out, type, size, inode);
    return SUCCESS;
  }

  private writeFilestat(out: number, type: number, size: bigint, inode: bigint = 1n): void {
    this.writeU64(out, 0n);
    this.writeU64(out + 8, inode);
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

  private fdAllocate(fd: number, offset: bigint, length: bigint): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    const target = Number(offset + length);
    if (handle.node.data.length >= target) return SUCCESS;
    const next = new Uint8Array(target);
    next.set(handle.node.data);
    handle.node.data = next;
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
    const base =
      whence === 0 ? 0 : whence === 1 ? handle.position : handle.node.data.length;
    const position = base + Number(offset);
    if (position < 0) return INVAL;
    handle.position = position;
    this.writeU64(newOffset, BigInt(position));
    return SUCCESS;
  }

  private fdTell(fd: number, out: number): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    this.writeU64(out, BigInt(handle.position));
    return SUCCESS;
  }

  private fdRead(fd: number, iovs: number, iovsLen: number, nreadPtr: number): number {
    if (fd === 0) {
      const text = this.options.readStdin?.() ?? '';
      const encoded = new TextEncoder().encode(text);
      let offset = 0;
      for (let index = 0; index < iovsLen && offset < encoded.length; index++) {
        const base = this.u32(iovs + index * 8);
        const length = Math.min(this.u32(iovs + index * 8 + 4), encoded.length - offset);
        this.bytes.set(encoded.subarray(offset, offset + length), base);
        offset += length;
      }
      this.writeU32(nreadPtr, offset);
      return SUCCESS;
    }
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
    this.writeU32(nreadPtr, total);
    return SUCCESS;
  }

  private fdPread(fd: number, iovs: number, iovsLen: number, offset: bigint, nreadPtr: number): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    const start = Number(offset);
    const remaining = Math.max(0, handle.node.data.length - start);
    let total = 0;
    for (let index = 0; index < iovsLen && total < remaining; index++) {
      const base = this.u32(iovs + index * 8);
      const length = Math.min(this.u32(iovs + index * 8 + 4), remaining - total);
      this.bytes.set(handle.node.data.subarray(start + total, start + total + length), base);
      total += length;
    }
    this.writeU32(nreadPtr, total);
    return SUCCESS;
  }

  private fdWrite(fd: number, iovs: number, iovsLen: number, nwrittenPtr: number): number {
    let written = 0;
    const chunks: Uint8Array[] = [];
    for (let index = 0; index < iovsLen; index++) {
      const base = this.u32(iovs + index * 8);
      const length = this.u32(iovs + index * 8 + 4);
      const chunk = this.bytes.slice(base, base + length);
      chunks.push(chunk);
      written += length;
    }
    const merged = new Uint8Array(written);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    if (fd === 1 || fd === 2) {
      const text = new TextDecoder().decode(merged);
      if (fd === 1) this.options.onStdout(text);
      else this.options.onStderr(text);
      this.writeU32(nwrittenPtr, written);
      return SUCCESS;
    }
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    if (handle.readonly) return BADF;
    const position = handle.append ? handle.node.data.length : handle.position;
    const end = position + merged.length;
    if (end > handle.node.data.length) {
      const next = new Uint8Array(end);
      next.set(handle.node.data);
      handle.node.data = next;
    }
    handle.node.data.set(merged, position);
    handle.position = end;
    this.writeU32(nwrittenPtr, written);
    return SUCCESS;
  }

  private fdPwrite(fd: number, iovs: number, iovsLen: number, offset: bigint, nwrittenPtr: number): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'file') return BADF;
    let written = 0;
    let position = Number(offset);
    for (let index = 0; index < iovsLen; index++) {
      const base = this.u32(iovs + index * 8);
      const length = this.u32(iovs + index * 8 + 4);
      const chunk = this.bytes.slice(base, base + length);
      const end = position + chunk.length;
      if (end > handle.node.data.length) {
        const next = new Uint8Array(end);
        next.set(handle.node.data);
        handle.node.data = next;
      }
      handle.node.data.set(chunk, position);
      position = end;
      written += chunk.length;
    }
    this.writeU32(nwrittenPtr, written);
    return SUCCESS;
  }

  private fdReaddir(fd: number, buf: number, bufLen: number, cookie: bigint, usedPtr: number): number {
    const handle = this.handles.get(fd);
    if (!handle || handle.kind !== 'dir') return NOTDIR;
    const entries = [...handle.node.entries].map(([name, node]) => ({ name, node }));
    let written = 0;
    let index = Number(cookie);
    while (index < entries.length) {
      const entry = entries[index];
      const name = new TextEncoder().encode(entry.name);
      const record = 24 + name.length;
      if (written + record > bufLen) break;
      const at = buf + written;
      this.writeU64(at, BigInt(index + 1));
      this.writeU64(at + 8, inodeOf(entry.node));
      this.writeU32(at + 16, name.length);
      this.writeU8(at + 20, entry.node.kind === 'dir' ? FILETYPE_DIRECTORY : FILETYPE_REGULAR_FILE);
      this.bytes.set(name, at + 24);
      written += record;
      index += 1;
    }
    this.writeU32(usedPtr, written);
    return SUCCESS;
  }

  private fdRenumber(from: number, to: number): number {
    const handle = this.handles.get(from);
    if (!handle) return BADF;
    this.handles.delete(from);
    this.handles.set(to, handle);
    return SUCCESS;
  }

  /* ------------------------------ path access ----------------------------- */

  private rootOf(fd: number): DirHandle | null {
    const handle = this.handles.get(fd);
    return handle && handle.kind === 'dir' ? handle : null;
  }

  private resolve(fd: number, path: string): FsNode | null {
    const root = this.rootOf(fd);
    return root ? resolveNode(root.node, path) : null;
  }

  private resolveParent(fd: number, path: string): { parent: DirNode; name: string } | null {
    const root = this.rootOf(fd);
    if (!root) return null;
    const components = parts(path);
    const name = components.pop();
    if (!name) return null;
    let node: FsNode = root.node;
    for (const part of components) {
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

  private pathExists(fd: number, pathPtr: number, pathLen: number): number {
    return this.resolve(fd, this.string(pathPtr, pathLen)) ? SUCCESS : NOENT;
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
      inodeOf(node),
    );
    return SUCCESS;
  }

  private pathLink(
    oldFd: number,
    _oldFlags: number,
    oldPathPtr: number,
    oldLen: number,
    newFd: number,
    newPathPtr: number,
    newLen: number,
  ): number {
    const node = this.resolve(oldFd, this.string(oldPathPtr, oldLen));
    if (!node) return NOENT;
    const target = this.resolveParent(newFd, this.string(newPathPtr, newLen));
    if (!target) return NOENT;
    target.parent.entries.set(target.name, node);
    return SUCCESS;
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
    const options: OpenOptions = {
      create: (oflags & 1) !== 0,
      directoryOnly: (oflags & 2) !== 0,
      exclusive: (oflags & 4) !== 0,
      truncate: (oflags & 8) !== 0,
      append: (fdflags & 1) !== 0,
    };
    const existing = this.resolve(fd, path);
    if (existing?.kind === 'dir') return this.openDirectory(existing, openedPtr);
    if (existing?.kind === 'file') return this.openFile(existing, options, openedPtr);
    if (!options.create) return NOENT;
    const resolved = this.resolveParent(fd, path);
    if (!resolved) return NOENT;
    return options.directoryOnly
      ? this.createDirectory(resolved, openedPtr)
      : this.createFile(resolved, options.append, openedPtr);
  }

  /** Registers an open handle and reports its fd to the guest. */
  private openHandle(handle: Handle, openedPtr: number): number {
    const opened = this.nextFd++;
    this.handles.set(opened, handle);
    this.writeU32(openedPtr, opened);
    return SUCCESS;
  }

  private openDirectory(node: DirNode, openedPtr: number): number {
    return this.openHandle({ kind: 'dir', node, preopenPath: null }, openedPtr);
  }

  private openFile(node: FileNode, options: OpenOptions, openedPtr: number): number {
    if (options.exclusive && options.create) return EXIST;
    if (options.directoryOnly) return NOTDIR;
    if (options.truncate) node.data = new Uint8Array(0);
    return this.openHandle(
      {
        kind: 'file',
        node,
        position: options.append ? node.data.length : 0,
        append: options.append,
        readonly: false,
      },
      openedPtr,
    );
  }

  private createDirectory(resolved: { parent: DirNode; name: string }, openedPtr: number): number {
    const created = directory();
    resolved.parent.entries.set(resolved.name, created);
    return this.openHandle({ kind: 'dir', node: created, preopenPath: null }, openedPtr);
  }

  private createFile(
    resolved: { parent: DirNode; name: string },
    append: boolean,
    openedPtr: number,
  ): number {
    const node = file(new Uint8Array(0));
    resolved.parent.entries.set(resolved.name, node);
    return this.openHandle(
      { kind: 'file', node, position: 0, append, readonly: false },
      openedPtr,
    );
  }

  private pathReadlink(
    fd: number,
    pathPtr: number,
    pathLen: number,
    _buf: number,
    _bufLen: number,
    _used: number,
  ): number {
    const node = this.resolve(fd, this.string(pathPtr, pathLen));
    return node ? INVAL : NOENT;
  }

  private pathRemoveDirectory(fd: number, pathPtr: number, pathLen: number): number {
    const path = this.string(pathPtr, pathLen);
    const node = this.resolve(fd, path);
    if (!node) return NOENT;
    if (node.kind !== 'dir') return NOTDIR;
    if (node.entries.size > 0) return NOTEMPTY;
    const resolved = this.resolveParent(fd, path);
    if (!resolved) return NOENT;
    resolved.parent.entries.delete(resolved.name);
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
    _oldPathPtr: number,
    _oldLen: number,
    _fd: number,
    _newPathPtr: number,
    _newLen: number,
  ): number {
    return NOTSUP;
  }

  private pathUnlinkFile(fd: number, pathPtr: number, pathLen: number): number {
    const path = this.string(pathPtr, pathLen);
    const node = this.resolve(fd, path);
    if (!node) return NOENT;
    if (node.kind === 'dir') return ISDIR;
    const resolved = this.resolveParent(fd, path);
    if (!resolved) return NOENT;
    resolved.parent.entries.delete(resolved.name);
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

  /* --------------------------------- random -------------------------------- */

  private randomGet(buf: number, len: number): number {
    const target = this.bytes.subarray(buf, buf + len);
    for (let offset = 0; offset < target.length; offset += 0x10000) {
      crypto.getRandomValues(target.subarray(offset, Math.min(offset + 0x10000, target.length)));
    }
    return SUCCESS;
  }
}

