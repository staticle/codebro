/**
 * Minimal WebAssembly instruction decoder for TeaVM debug-info calibration.
 *
 * TeaVM 0.12.3 line-table addresses can point a byte or two before the
 * instruction they describe (and are shifted relative to the code section),
 * so a wasm breakpoint patched at a raw line address can corrupt an
 * instruction and trap. This decoder walks every function body of the code
 * section and returns the byte offset of each instruction start, in the code
 * section's payload-relative address space (the space LLDB and WAMR use).
 *
 * Only immediate shapes are decoded - enough to advance from one opcode to
 * the next - and the result is self-checking: `collectInstructionStarts`
 * throws unless every one of the module's function bodies decodes to exactly
 * its declared end.
 */

/** Unsigned LEB128, shared with the DWARF line-table reader. */
export function readUleb(bytes: Uint8Array, offset: number): { value: number; next: number } {
  let value = 0;
  let shift = 0;
  let cursor = offset;
  for (;;) {
    if (cursor >= bytes.length) throw new Error('truncated LEB128 in the wasm module');
    const byte = bytes[cursor++];
    value |= (byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) return { value: value >>> 0, next: cursor };
    shift += 7;
    if (shift > 35) throw new Error('oversized LEB128 in the wasm module');
  }
}

function readSleb(bytes: Uint8Array, offset: number): number {
  let cursor = offset;
  for (;;) {
    if (cursor >= bytes.length) throw new Error('truncated SLEB128 in the wasm module');
    const byte = bytes[cursor++];
    if ((byte & 0x80) === 0) return cursor;
  }
}

function skip(bytes: Uint8Array, offset: number, count: number): number {
  if (offset + count > bytes.length) throw new Error('truncated immediate in the wasm module');
  return offset + count;
}

/** Opcodes with no immediates. */
const NO_IMMEDIATE = new Set([
  0x00, 0x01, 0x05, 0x0b, 0x0f, 0x1a, 0x1b, // control, drop, select
  0xd1, 0xd3, 0xd4, // ref.is_null, ref.eq, ref.as_non_null
]);

/** Opcodes followed by a single index (local, global, label, call, table...). */
const SINGLE_INDEX = new Set([
  0x0c, 0x0d, 0x10, 0x12, 0x14, 0x15, // br, br_if, call, return_call, call_ref...
  0x20, 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, // local/global/table
  0x3f, 0x40, // memory.size, memory.grow
  0xd2, 0xd5, 0xd6, // ref.func, br_on_null, br_on_non_null
]);

/** Immediates of the 0xfc (miscellaneous) opcode family, by sub-opcode. */
const MISC_IMMEDIATES: Record<number, number> = {
  8: 2, // memory.init dataidx, memidx
  9: 1, // data.drop
  10: 2, // memory.copy dst, src
  11: 1, // memory.fill
  12: 1, // memory.discard
  13: 2, // table.init
  14: 1, // elem.drop
  15: 2, // table.copy
  16: 1, // table.grow
  17: 1, // table.size
  18: 1, // table.fill
};

function indices(bytes: Uint8Array, cursor: number, count: number): number {
  for (let index = 0; index < count; index += 1) cursor = readUleb(bytes, cursor).next;
  return cursor;
}

function memArg(bytes: Uint8Array, cursor: number): number {
  return indices(bytes, cursor, 2);
}

function miscImmediate(bytes: Uint8Array, cursor: number): number {
  const sub = readUleb(bytes, cursor);
  const count = MISC_IMMEDIATES[sub.value];
  if (count === undefined && sub.value > 18) {
    throw new Error(`unknown 0xfc sub-opcode ${sub.value}`);
  }
  return indices(bytes, sub.next, count ?? 0);
}

/** Immediates of the opcodes that are neither index-only nor fixed-width. */
function specialImmediate(bytes: Uint8Array, opcode: number, cursor: number): number {
  switch (opcode) {
    case 0x02: // block
    case 0x03: // loop
    case 0x04: // if
    case 0xd0: // ref.null
      return readSleb(bytes, cursor);
    case 0x41: // i32.const
    case 0x42: // i64.const
    case 0x43: // f32.const
    case 0x44: // f64.const
      return constantImmediate(bytes, opcode, cursor);
    case 0xfc:
      return miscImmediate(bytes, cursor);
    default:
      return indexedImmediate(bytes, opcode, cursor);
  }
}

/** Immediate of a numeric constant: an LEB or a fixed float width. */
function constantImmediate(bytes: Uint8Array, opcode: number, cursor: number): number {
  switch (opcode) {
    case 0x41: // i32.const
    case 0x42: // i64.const
      return readSleb(bytes, cursor);
    case 0x43: // f32.const
      return skip(bytes, cursor, 4);
    default: // f64.const
      return skip(bytes, cursor, 8);
  }
}

/** Immediate of an instruction that references labels, functions or types. */
function indexedImmediate(bytes: Uint8Array, opcode: number, cursor: number): number {
  switch (opcode) {
    case 0x0e: {
      // br_table: a label vector plus a default label.
      const count = readUleb(bytes, cursor);
      return indices(bytes, count.next, count.value + 1);
    }
    case 0x11: // call_indirect
    case 0x13: // return_call_indirect
      return indices(bytes, cursor, 2);
    case 0x1c: {
      // select with an explicit result type vector.
      const count = readUleb(bytes, cursor);
      let next = count.next;
      for (let index = 0; index < count.value; index += 1) next = readSleb(bytes, next);
      return next;
    }
    default:
      return rejectedImmediate(opcode, cursor);
  }
}

/** Prefix opcodes the TeaVM decoder does not support, and unknown opcodes. */
function rejectedImmediate(opcode: number, cursor: number): number {
  switch (opcode) {
    case 0xfb:
      throw new Error('GC-prefixed instructions are not supported by the TeaVM decoder');
    case 0xfd:
      throw new Error('SIMD instructions are not supported by the TeaVM decoder');
    case 0xfe:
      throw new Error('atomic instructions are not supported by the TeaVM decoder');
    default:
      throw new Error(`unknown wasm opcode 0x${opcode.toString(16)} at offset ${cursor - 1}`);
  }
}

/** Length in bytes of the instruction at `offset`. */
function instructionLength(bytes: Uint8Array, offset: number): number {
  const opcode = bytes[offset];
  if (opcode === undefined) throw new Error('truncated instruction in the wasm module');
  const cursor = offset + 1;
  if (NO_IMMEDIATE.has(opcode)) return 1;
  if (SINGLE_INDEX.has(opcode)) return readUleb(bytes, cursor).next - offset;
  if (opcode >= 0x28 && opcode <= 0x3e) return memArg(bytes, cursor) - offset;
  // Numeric instructions (and the fixed set of no-immediate reference ops).
  if (opcode >= 0x45 && opcode <= 0xc4) return 1;
  return specialImmediate(bytes, opcode, cursor) - offset;
}

/** Skips a function body's locals declaration; returns the first instruction. */
function skipLocals(bytes: Uint8Array, cursor: number, bodyEnd: number): number {
  const localGroups = readUleb(bytes, cursor);
  cursor = localGroups.next;
  for (let group = 0; group < localGroups.value; group += 1) {
    const count = readUleb(bytes, cursor);
    cursor = count.next;
    cursor += 1; // value type
    if (cursor > bodyEnd) throw new Error('truncated wasm locals declaration');
  }
  return cursor;
}

/** Records one function body's instruction starts; returns the body end. */
function decodeFunctionBody(
  bytes: Uint8Array,
  bodyStart: number,
  bodyEnd: number,
  codeOffset: number,
  starts: number[],
): number {
  let cursor = skipLocals(bytes, bodyStart, bodyEnd);
  for (;;) {
    starts.push((cursor - codeOffset) >>> 0);
    const opcode = bytes[cursor];
    cursor += instructionLength(bytes, cursor);
    if (cursor > bodyEnd) throw new Error('wasm instruction overran its function body');
    // The body ends with the outermost `end` at its declared size.
    if (opcode === 0x0b && cursor === bodyEnd) return cursor;
  }
}

/**
 * Every instruction start of the module's code section, payload-relative and
 * ascending. Throws when any function body does not decode to its exact end,
 * so a decoder gap cannot silently produce wrong breakpoint addresses.
 */
export function collectInstructionStarts(
  bytes: Uint8Array,
  codeOffset: number,
  codeSize: number,
): Uint32Array {
  const starts: number[] = [];
  let cursor = codeOffset;
  const end = codeOffset + codeSize;
  const functionCount = readUleb(bytes, cursor);
  cursor = functionCount.next;
  for (let index = 0; index < functionCount.value; index += 1) {
    const bodySize = readUleb(bytes, cursor);
    cursor = bodySize.next;
    const bodyEnd = cursor + bodySize.value;
    if (bodyEnd > end) throw new Error('truncated wasm function body');
    cursor = decodeFunctionBody(bytes, cursor, bodyEnd, codeOffset, starts);
  }
  if (cursor !== end) throw new Error('wasm code section has trailing bytes');
  return Uint32Array.from(starts);
}
