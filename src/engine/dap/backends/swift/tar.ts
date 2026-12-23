/**
 * Minimal ustar reader for the Swift sysroot archive.
 *
 * The toolchain ships its sysroot as `swift-sysroot-core.tar.gz`; extracting it
 * into the in-memory WASI file system is what makes the frontend find its
 * headers, modules and static libraries. Handles regular files, directories,
 * GNU long names and pax extended headers.
 */
import { ensureDirectory, writeNode, type FsNode } from './wasi';

const text = new TextDecoder();

/** Reads an octal (or base-256) numeric header field. */
function numeric(header: Uint8Array, offset: number, length: number): number {
  if (header[offset] & 0x80) {
    let value = 0;
    for (let index = offset + 1; index < offset + length; index++) {
      value = value * 256 + header[index];
    }
    return value;
  }
  let end = offset;
  while (end < offset + length && header[end] !== 0) end += 1;
  const field = text.decode(header.subarray(offset, end)).trim();
  return field ? Number.parseInt(field, 8) : 0;
}

/** Reads a NUL-terminated header field. */
function field(header: Uint8Array, offset: number, length: number): string {
  let end = offset;
  while (end < offset + length && header[end] !== 0) end += 1;
  return text.decode(header.subarray(offset, end));
}

/** Parses `key=value` records of a pax extended header. */
function paxRecords(data: Uint8Array): Record<string, string> {
  const records: Record<string, string> = {};
  const content = text.decode(data);
  let pos = 0;
  while (pos < content.length) {
    const space = content.indexOf(' ', pos);
    if (space < 0) break;
    const length = Number.parseInt(content.slice(pos, space), 10);
    if (!Number.isFinite(length) || length <= 0) break;
    const record = content.slice(space + 1, pos + length - 1);
    const equals = record.indexOf('=');
    if (equals > 0) records[record.slice(0, equals)] = record.slice(equals + 1);
    pos += length;
  }
  return records;
}

/** Extracts an uncompressed tar archive into `root`. */
export function extractTar(tar: Uint8Array, root: Extract<FsNode, { kind: 'dir' }>): void {
  let pos = 0;
  let state: TarState = { longName: null, pax: {} };
  while (pos + 512 <= tar.length) {
    const header = tar.subarray(pos, pos + 512);
    pos += 512;
    if (header.every((byte) => byte === 0)) break;
    const size = numeric(header, 124, 12);
    const data = tar.subarray(pos, pos + size);
    pos += Math.ceil(size / 512) * 512;
    state = extractEntry(header, data, root, state);
  }
}

/** Long-name and pax attributes an entry inherits from the ones before it. */
interface TarState {
  longName: string | null;
  pax: Record<string, string>;
}

/** Handles one tar entry; returns the state the next entry inherits. */
function extractEntry(
  header: Uint8Array,
  data: Uint8Array,
  root: Extract<FsNode, { kind: 'dir' }>,
  state: TarState,
): TarState {
  const type = header[156] === 0 ? '0' : String.fromCharCode(header[156]);
  if (type === 'L') return { ...state, longName: text.decode(data).replace(/\0+$/, '') };
  if (type === 'K' || type === 'g') return state;
  if (type === 'x') return { ...state, pax: { ...state.pax, ...paxRecords(data) } };
  const name = field(header, 0, 100);
  const prefix = field(header, 345, 155);
  const path = state.pax.path ?? state.longName ?? (prefix ? `${prefix}/${name}` : name);
  const normalized = path.replace(/^\.?\//, '').replace(/\/+$/, '');
  if (normalized) {
    if (type === '5') {
      ensureDirectory(root, normalized);
    } else if (type === '0' || type === '7') {
      writeNode(root, normalized, data.slice());
    }
    // Links, devices and fifos do not occur in the Swift sysroot.
  }
  return { longName: null, pax: {} };
}
