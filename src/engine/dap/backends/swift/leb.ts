/**
 * LEB128 primitives shared by the wasm rewriter and the DWARF reader.
 *
 * Both use 32-bit values: wasm indices and DWARF offsets are u32, and every
 * sleb here fits a signed 32-bit integer (line deltas, fbreg offsets).
 */

/** One decoded LEB: the value and how many bytes it occupied. */
interface DecodedLeb {
  value: number;
  length: number;
}

/** Reads an unsigned LEB128 at `pos`. */
export function readUleb(bytes: Uint8Array, pos: number): DecodedLeb {
  let value = 0;
  let shift = 0;
  let length = 0;
  for (;;) {
    const byte = bytes[pos + length];
    if (byte === undefined) throw new Error('Unexpected end of data while reading a LEB128 value');
    length += 1;
    value |= (byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) break;
    shift += 7;
    if (shift > 35) throw new Error('LEB128 value is too large');
  }
  return { value: value >>> 0, length };
}

/** Reads a signed LEB128 at `pos`. */
export function readSleb(bytes: Uint8Array, pos: number): DecodedLeb {
  let value = 0;
  let shift = 0;
  let length = 0;
  let byte = 0;
  do {
    byte = bytes[pos + length];
    if (byte === undefined) throw new Error('Unexpected end of data while reading a LEB128 value');
    value |= (byte & 0x7f) << shift;
    shift += 7;
    length += 1;
  } while (byte & 0x80);
  if (shift < 32 && byte & 0x40) value |= -1 << shift;
  return { value, length };
}

/** Encodes a 32-bit value as unsigned LEB128. */
export function encodeUleb(value: number): Uint8Array {
  const out: number[] = [];
  let rest = value >>> 0;
  do {
    let byte = rest & 0x7f;
    rest >>>= 7;
    if (rest !== 0) byte |= 0x80;
    out.push(byte);
  } while (rest !== 0);
  return Uint8Array.from(out);
}

/** Encodes a signed value as LEB128. */
export function encodeSleb(value: number): Uint8Array {
  const out: number[] = [];
  let rest = value | 0;
  for (;;) {
    const byte = rest & 0x7f;
    rest >>= 7;
    const done = (rest === 0 && (byte & 0x40) === 0) || (rest === -1 && (byte & 0x40) !== 0);
    out.push(done ? byte : byte | 0x80);
    if (done) break;
  }
  return Uint8Array.from(out);
}

/** Concatenates byte chunks into one array. */
export function concat(chunks: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (const chunk of chunks) length += chunk.length;
  const out = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/** Reads a NUL-terminated string at `pos`. */
export function readCString(bytes: Uint8Array, pos: number): string {
  let end = pos;
  while (end < bytes.length && bytes[end] !== 0) end += 1;
  return new TextDecoder().decode(bytes.subarray(pos, end));
}

/**
 * Narrows a byte view for APIs (WebAssembly.compile, Blob) whose types reject
 * views over a SharedArrayBuffer. All callers pass ordinary ArrayBuffer data.
 */
export function bufferSource(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  return bytes as Uint8Array<ArrayBuffer>;
}

/** Reads a wasm name: a LEB length followed by that many UTF-8 bytes. */
export function readWasmName(bytes: Uint8Array, pos: number): { value: string; length: number } {
  const size = readUleb(bytes, pos);
  const start = pos + size.length;
  return {
    value: new TextDecoder().decode(bytes.subarray(start, start + size.value)),
    length: size.length + size.value,
  };
}

/** Encodes a wasm name (LEB length + UTF-8 bytes). */
export function encodeWasmName(text: string): Uint8Array {
  const encoded = new TextEncoder().encode(text);
  return concat([encodeUleb(encoded.length), encoded]);
}

/** Little-endian u32 read. */
export function u32(bytes: Uint8Array, pos: number): number {
  return (
    (bytes[pos] | (bytes[pos + 1] << 8) | (bytes[pos + 2] << 16) | (bytes[pos + 3] << 24)) >>> 0
  );
}

/** Little-endian u16 read. */
export function u16(bytes: Uint8Array, pos: number): number {
  return bytes[pos] | (bytes[pos + 1] << 8);
}
