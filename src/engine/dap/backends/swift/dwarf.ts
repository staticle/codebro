/**
 * DWARF v4 reader for the Swift toolchain's wasm output.
 *
 * Only what a source-level debugger needs is decoded: the line program
 * (statement rows and their code addresses), the DIE tree with subprogram
 * ranges, frame bases and variable locations, and the location expressions
 * Swift emits for wasm targets (`DW_OP_fbreg` and `DW_OP_WASM_location`).
 * Types are kept minimal on purpose: Swift's DWARF has no base types or member
 * layout, so a type is only a name and an optional byte size.
 *
 * All code addresses are relative to the start of the wasm code section
 * payload, which is the convention the toolchain uses.
 */
import { readCString, readSleb, readUleb, u16, u32 } from './leb';

/* --------------------------------- constants -------------------------------- */

const DW_TAG_subprogram = 0x2e;
const DW_TAG_inlined_subroutine = 0x1d;
const DW_TAG_variable = 0x34;
const DW_TAG_formal_parameter = 0x05;

const DW_AT_location = 0x02;
const DW_AT_name = 0x03;
const DW_AT_byte_size = 0x0b;
const DW_AT_low_pc = 0x11;
const DW_AT_high_pc = 0x12;
const DW_AT_decl_line = 0x3b;
const DW_AT_frame_base = 0x40;
const DW_AT_type = 0x49;
const DW_AT_ranges = 0x55;
const DW_AT_linkage_name = 0x6e;

const DW_AT_declaration = 0x3c;

/** Location expression opcodes this reader understands. */
const DW_OP_addr = 0x03;
const DW_OP_plus = 0x22;
const DW_OP_fbreg = 0x91;
const DW_OP_WASM_location = 0xed;
const DW_OP_stack_value = 0x9f;

/* ------------------------------- line program ------------------------------- */

/** One row of the line program. */
export interface LineRow {
  address: number;
  file: number;
  line: number;
  column: number;
  isStmt: boolean;
  prologueEnd: boolean;
  epilogueBegin: boolean;
  discriminator: number;
  endSequence: boolean;
}

/** A line-program sequence: one function's contiguous address range. */
interface LineSequence {
  start: number;
  end: number;
  rows: LineRow[];
}

export interface LineTable {
  files: string[];
  sequences: LineSequence[];
}

/** Fixed fields of one line-program unit's header. */
interface LineHeader {
  minInstructionLength: number;
  maxOpsPerInstruction: number;
  defaultIsStmt: boolean;
  lineBase: number;
  lineRange: number;
  opcodeBase: number;
  standardLengths: number[];
  directories: string[];
  fileEntries: { name: string; directory: number }[];
  /** First byte of the line program. */
  programStart: number;
  unitEnd: number;
  addressSize: number;
}

/** Mutable state of the line-program state machine. */
interface LineState {
  address: number;
  opIndex: number;
  file: number;
  line: number;
  column: number;
  isStmt: boolean;
  prologueEnd: boolean;
  epilogueBegin: boolean;
  discriminator: number;
  sequenceStart: number;
  rows: LineRow[];
}

function initialState(defaultIsStmt: boolean): LineState {
  return {
    address: 0,
    opIndex: 0,
    file: 1,
    line: 1,
    column: 0,
    isStmt: defaultIsStmt,
    prologueEnd: false,
    epilogueBegin: false,
    discriminator: 0,
    sequenceStart: 0,
    rows: [],
  };
}

/** Parses the unit header that starts at `unitStart`. */
function parseLineHeader(bytes: Uint8Array, unitStart: number, addressSize: number): LineHeader {
  let pos = unitStart;
  const unitLength = u32(bytes, pos);
  pos += 4;
  const unitEnd = pos + unitLength;
  const version = u16(bytes, pos);
  pos += 2;
  if (version < 2 || version > 4) throw new Error(`Unsupported .debug_line version ${version}`);
  const headerLength = u32(bytes, pos);
  pos += 4;
  const programStart = pos + headerLength;
  const minInstructionLength = bytes[pos++];
  const maxOpsPerInstruction = version >= 4 ? bytes[pos++] : 1;
  const defaultIsStmt = bytes[pos++] !== 0;
  const lineBase = (bytes[pos++] << 24) >> 24;
  const lineRange = bytes[pos++];
  const opcodeBase = bytes[pos++];
  const standardLengths: number[] = [];
  for (let opcode = 1; opcode < opcodeBase; opcode++) standardLengths[opcode] = bytes[pos++];

  const directories: string[] = [''];
  for (;;) {
    const directory = readCString(bytes, pos);
    pos += directory.length + 1;
    if (!directory) break;
    directories.push(directory);
  }
  const fileEntries: { name: string; directory: number }[] = [];
  for (;;) {
    const name = readCString(bytes, pos);
    pos += name.length + 1;
    if (!name) break;
    const directory = readUleb(bytes, pos);
    pos += directory.length;
    pos += readUleb(bytes, pos).length; // mtime
    pos += readUleb(bytes, pos).length; // file length
    fileEntries.push({ name, directory: directory.value });
  }
  return {
    minInstructionLength,
    maxOpsPerInstruction,
    defaultIsStmt,
    lineBase,
    lineRange,
    opcodeBase,
    standardLengths,
    directories,
    fileEntries,
    programStart,
    unitEnd,
    addressSize,
  };
}

/** Appends the current state as a row, or closes the sequence. */
function emitRow(
  state: LineState,
  sequences: LineSequence[],
  endSequence: boolean,
  defaultIsStmt: boolean,
): void {
  const row: LineRow = {
    address: state.address,
    file: state.file,
    line: state.line,
    column: state.column,
    isStmt: state.isStmt,
    prologueEnd: state.prologueEnd,
    epilogueBegin: state.epilogueBegin,
    discriminator: state.discriminator,
    endSequence,
  };
  if (endSequence) {
    sequences.push({ start: state.sequenceStart, end: state.address, rows: state.rows });
    Object.assign(state, initialState(defaultIsStmt));
    return;
  }
  if (state.rows.length === 0 && state.sequenceStart === 0) state.sequenceStart = state.address;
  state.rows.push(row);
  state.prologueEnd = false;
  state.epilogueBegin = false;
  state.discriminator = 0;
}

/** Advances the address by `operations` (VLIW-aware, as the spec defines). */
function advanceAddress(state: LineState, header: LineHeader, operations: number): void {
  state.address +=
    header.minInstructionLength *
    Math.floor((state.opIndex + operations) / header.maxOpsPerInstruction);
  state.opIndex = (state.opIndex + operations) % header.maxOpsPerInstruction;
}

/** Applies one special opcode: advance line and address, then emit a row. */
function specialOpcode(
  state: LineState,
  opcode: number,
  header: LineHeader,
  sequences: LineSequence[],
): void {
  const adjusted = opcode - header.opcodeBase;
  advanceAddress(state, header, Math.floor(adjusted / header.lineRange));
  state.line += header.lineBase + (adjusted % header.lineRange);
  emitRow(state, sequences, false, header.defaultIsStmt);
}

/** Applies one standard opcode; returns the new program position. */
function standardOpcode(
  state: LineState,
  opcode: number,
  header: LineHeader,
  sequences: LineSequence[],
  bytes: Uint8Array,
  pos: number,
): number {
  switch (opcode) {
    case 1:
      emitRow(state, sequences, false, header.defaultIsStmt);
      return pos;
    case 2: {
      const advance = readUleb(bytes, pos);
      state.address += advance.value;
      return pos + advance.length;
    }
    case 3: {
      const delta = readSleb(bytes, pos);
      state.line += delta.value;
      return pos + delta.length;
    }
    case 4: {
      const fileIndex = readUleb(bytes, pos);
      state.file = fileIndex.value;
      return pos + fileIndex.length;
    }
    case 5: {
      const columnIndex = readUleb(bytes, pos);
      state.column = columnIndex.value;
      return pos + columnIndex.length;
    }
    case 6:
      state.isStmt = !state.isStmt;
      return pos;
    case 7:
      return pos;
    case 8:
      // DW_LNS_const_add_pc: the address advance of special opcode 255.
      advanceAddress(state, header, Math.floor((255 - header.opcodeBase) / header.lineRange));
      return pos;
    case 9:
      state.address += bytes[pos] | (bytes[pos + 1] << 8);
      return pos + 2;
    case 10:
      state.prologueEnd = true;
      return pos;
    case 11:
      state.epilogueBegin = true;
      return pos;
    case 12:
      return pos + 1;
    default: {
      // Unknown standard opcode: skip its declared operands.
      let cursor = pos;
      for (let operand = 0; operand < (header.standardLengths[opcode] ?? 0); operand++) {
        cursor += readUleb(bytes, cursor).length;
      }
      return cursor;
    }
  }
}

/** Applies one extended opcode; returns the new program position. */
function extendedOpcode(
  state: LineState,
  bytes: Uint8Array,
  pos: number,
  header: LineHeader,
  sequences: LineSequence[],
  files: string[],
): number {
  const length = readUleb(bytes, pos);
  pos += length.length;
  const subEnd = pos + length.value;
  const sub = bytes[pos];
  if (sub === 1) {
    emitRow(state, sequences, true, header.defaultIsStmt);
  } else if (sub === 2) {
    // DW_LNE_set_address: the operand is the target address.
    state.address = 0;
    for (let index = 0; index < header.addressSize; index++) {
      state.address += bytes[subEnd - header.addressSize + index] * 2 ** (8 * index);
    }
  } else if (sub === 3) {
    // DW_LNE_define_file: name, dir, mtime, length.
    const name = readCString(bytes, pos + 1);
    let cursor = pos + 1 + name.length + 1;
    const directory = readUleb(bytes, cursor);
    cursor += directory.length;
    cursor += readUleb(bytes, cursor).length;
    cursor += readUleb(bytes, cursor).length;
    header.fileEntries.push({ name, directory: directory.value });
    files.push(name);
  } else if (sub === 4) {
    state.discriminator = readUleb(bytes, pos + 1).value;
  }
  return subEnd;
}

/** Runs one unit's line program over its header. */
function runLineProgram(
  bytes: Uint8Array,
  header: LineHeader,
  files: string[],
  sequences: LineSequence[],
): void {
  const state = initialState(header.defaultIsStmt);
  let pos = header.programStart;
  while (pos < header.unitEnd) {
    const opcode = bytes[pos++];
    if (opcode >= header.opcodeBase) specialOpcode(state, opcode, header, sequences);
    else if (opcode === 0) {
      pos = extendedOpcode(state, bytes, pos, header, sequences, files);
    } else {
      pos = standardOpcode(state, opcode, header, sequences, bytes, pos);
    }
  }
}

/**
 * Parses `.debug_line`. `addressSize` is the CU's address size (wasm is 4);
 * it only sizes the `DW_LNE_set_address` operand.
 */
export function parseLineTable(bytes: Uint8Array, addressSize = 4): LineTable {
  const files: string[] = [];
  const sequences: LineSequence[] = [];
  let pos = 0;
  while (pos < bytes.length) {
    const header = parseLineHeader(bytes, pos, addressSize);
    for (const entry of header.fileEntries) {
      const directory = header.directories[entry.directory] ?? '';
      files.push(
        entry.name.startsWith('/') || !directory
          ? entry.name
          : `${directory.replace(/\/$/, '')}/${entry.name}`,
      );
    }
    runLineProgram(bytes, header, files, sequences);
    pos = header.unitEnd;
  }
  return { files, sequences };
}

/** The row in effect at `address`, or null when no sequence covers it. */
export function rowAt(table: LineTable, address: number): LineRow | null {
  for (const sequence of table.sequences) {
    if (address < sequence.start || address >= sequence.end) continue;
    let found: LineRow | null = null;
    for (const row of sequence.rows) {
      if (row.address <= address) found = row;
      else break;
    }
    return found;
  }
  return null;
}

/* ---------------------------------- .debug_info --------------------------------- */

interface AttrValue {
  form: number;
  value: number | string | boolean | Uint8Array;
}

interface Die {
  offset: number;
  tag: number;
  attrs: Map<number, AttrValue>;
  children: Die[];
}

interface Abbrev {
  tag: number;
  children: boolean;
  attrs: { attr: number; form: number }[];
}

/** Reads the abbreviation table starting at `offset` in `.debug_abbrev`. */
function readAbbrevs(bytes: Uint8Array, offset: number): Map<number, Abbrev> {
  const table = new Map<number, Abbrev>();
  let pos = offset;
  for (;;) {
    const code = readUleb(bytes, pos);
    pos += code.length;
    if (code.value === 0) break;
    const tag = readUleb(bytes, pos);
    pos += tag.length;
    const children = bytes[pos++] !== 0;
    const attrs: { attr: number; form: number }[] = [];
    for (;;) {
      const attr = readUleb(bytes, pos);
      pos += attr.length;
      const form = readUleb(bytes, pos);
      pos += form.length;
      if (attr.value === 0 && form.value === 0) break;
      attrs.push({ attr: attr.value, form: form.value });
    }
    table.set(code.value, { tag: tag.value, children, attrs });
  }
  return table;
}

type FormRead = { value: AttrValue['value']; length: number };
type FormReader = (
  bytes: Uint8Array,
  pos: number,
  addressSize: number,
  strings: Uint8Array,
) => FormRead;

/** Reads `length` payload bytes after a `prefix`-byte size field. */
function blockOf(bytes: Uint8Array, pos: number, prefix: number, length: number): FormRead {
  return { value: bytes.slice(pos + prefix, pos + prefix + length), length: prefix + length };
}

const readAddr: FormReader = (bytes, pos, addressSize) => ({
  value: u32(bytes, pos),
  length: addressSize,
});
const readU8: FormReader = (bytes, pos) => ({ value: bytes[pos], length: 1 });
const readU16: FormReader = (bytes, pos) => ({ value: u16(bytes, pos), length: 2 });
const readU32: FormReader = (bytes, pos) => ({ value: u32(bytes, pos), length: 4 });
const readData8: FormReader = (bytes, pos) => ({
  value: u32(bytes, pos) + u32(bytes, pos + 4) * 2 ** 32,
  length: 8,
});
const readData16: FormReader = (bytes, pos) => ({ value: u32(bytes, pos), length: 16 });
const readFlag: FormReader = (bytes, pos) => ({ value: bytes[pos] !== 0, length: 1 });
const readPresent: FormReader = () => ({ value: true, length: 0 });
const readText: FormReader = (bytes, pos) => {
  const text = readCString(bytes, pos);
  return { value: text, length: text.length + 1 };
};
const readStrp: FormReader = (bytes, pos, _addressSize, strings) => ({
  value: readCString(strings, u32(bytes, pos)),
  length: 4,
});
const readSdata: FormReader = (bytes, pos) => {
  const value = readSleb(bytes, pos);
  return { value: value.value, length: value.length };
};
const readUdata: FormReader = (bytes, pos) => {
  const value = readUleb(bytes, pos);
  return { value: value.value, length: value.length };
};
const readBlock2: FormReader = (bytes, pos) => blockOf(bytes, pos, 2, u16(bytes, pos));
const readBlock4: FormReader = (bytes, pos) => blockOf(bytes, pos, 4, u32(bytes, pos));
const readBlock: FormReader = (bytes, pos) => {
  const length = readUleb(bytes, pos);
  return blockOf(bytes, pos, length.length, length.value);
};
const readBlock1: FormReader = (bytes, pos) => blockOf(bytes, pos, 1, bytes[pos]);
const readIndirect: FormReader = (bytes, pos, addressSize, strings) => {
  const actual = readUleb(bytes, pos);
  const inner = readForm(bytes, pos + actual.length, actual.value, addressSize, strings);
  return { value: inner.value, length: actual.length + inner.length };
};

/** How each supported DWARF form reads its operand. */
const FORM_READERS: Record<number, FormReader> = {
  0x01: readAddr,
  0x03: readBlock2,
  0x04: readBlock4,
  0x05: readU16,
  0x06: readU32,
  0x07: readData8,
  0x08: readText,
  0x09: readBlock,
  0x0a: readBlock1,
  0x0b: readU8,
  0x0c: readFlag,
  0x0d: readSdata,
  0x0e: readStrp,
  0x0f: readUdata,
  0x10: readU32,
  0x11: readU8,
  0x12: readU16,
  0x13: readU32,
  0x14: readData8,
  0x15: readUdata,
  0x16: readIndirect,
  0x17: readU32,
  0x18: readBlock,
  0x19: readPresent,
  0x1e: readData16,
  0x1f: readU32,
};

/** Reads one attribute value of `form` from `.debug_info`. */
function readForm(
  bytes: Uint8Array,
  pos: number,
  form: number,
  addressSize: number,
  stringSection: Uint8Array,
): FormRead {
  const reader = FORM_READERS[form];
  if (!reader) throw new Error(`Unsupported DWARF form 0x${form.toString(16)}`);
  return reader(bytes, pos, addressSize, stringSection);
}

/** An address range. */
export interface Range {
  low: number;
  high: number;
}

/** Reads a `.debug_ranges` list at `offset`, using `base` for base entries. */
function readRanges(section: Uint8Array, offset: number, base = 0): Range[] {
  const ranges: Range[] = [];
  let pos = offset;
  let currentBase = base;
  for (;;) {
    const begin = u32(section, pos);
    const end = u32(section, pos + 4);
    pos += 8;
    if (begin === 0 && end === 0) break;
    if (begin === 0xffffffff) {
      currentBase = end;
      continue;
    }
    ranges.push({ low: currentBase + begin, high: currentBase + end });
  }
  return ranges;
}

/** One compilation unit's DIE tree. */
interface CompileUnit {
  offset: number;
  addressSize: number;
  dies: Die[];
}

/** Parses every compilation unit in `.debug_info`. */
export function parseDebugInfo(
  info: Uint8Array,
  abbrev: Uint8Array,
  strings: Uint8Array,
): CompileUnit[] {
  const units: CompileUnit[] = [];
  let pos = 0;
  while (pos < info.length) {
    const parsed = parseUnit(info, abbrev, strings, pos);
    units.push(parsed.unit);
    pos = parsed.next;
  }
  return units;
}

/** One compilation unit: its header and its DIE tree. */
function parseUnit(
  info: Uint8Array,
  abbrev: Uint8Array,
  strings: Uint8Array,
  start: number,
): { unit: CompileUnit; next: number } {
  let pos = start + 4; // unit_length
  const unitEnd = pos + u32(info, start);
  const version = u16(info, pos);
  pos += 2;
  if (version !== 4 && version !== 3) {
    throw new Error(`Unsupported .debug_info version ${version}`);
  }
  if (version >= 5) throw new Error('DWARF 5 is not supported');
  const abbrevOffset = u32(info, pos);
  pos += 4;
  const addressSize = info[pos++];
  const abbrevs = readAbbrevs(abbrev, abbrevOffset);
  return {
    unit: { offset: start, addressSize, dies: parseDies(info, strings, pos, unitEnd, addressSize, abbrevs) },
    next: unitEnd,
  };
}

/** The DIE tree of one unit, read until `unitEnd`. */
function parseDies(
  info: Uint8Array,
  strings: Uint8Array,
  start: number,
  unitEnd: number,
  addressSize: number,
  abbrevs: Map<number, Abbrev>,
): Die[] {
  const roots: Die[] = [];
  const stack: Die[] = [];
  let pos = start;
  while (pos < unitEnd) {
    const code = readUleb(info, pos);
    pos += code.length;
    if (code.value === 0) {
      stack.pop();
      continue;
    }
    const abbrev = abbrevs.get(code.value);
    if (!abbrev) throw new Error(`Unknown DWARF abbreviation ${code.value}`);
    const die: Die = { offset: pos - code.length, tag: abbrev.tag, attrs: new Map(), children: [] };
    for (const spec of abbrev.attrs) {
      const read = readForm(info, pos, spec.form, addressSize, strings);
      pos += read.length;
      die.attrs.set(spec.attr, { form: spec.form, value: read.value });
    }
    if (stack.length) stack[stack.length - 1].children.push(die);
    else roots.push(die);
    if (abbrev.children) stack.push(die);
  }
  return roots;
}

/* ------------------------------ semantic model ------------------------------ */

/** A variable's storage as described by its location expression. */
type VariableLocation =
  | { kind: 'fbreg'; offset: number }
  | { kind: 'address'; address: number }
  | { kind: 'local'; index: number }
  | { kind: 'unknown' };

interface DwarfVariable {
  name: string;
  location: Uint8Array | null;
  typeOffset: number | null;
  ranges: Range[];
  declLine: number | null;
}

export interface DwarfFunction {
  name: string;
  ranges: Range[];
  /** Raw DW_AT_frame_base expression. */
  frameBase: Uint8Array | null;
  variables: DwarfVariable[];
  /** Nesting depth: 0 is a real function, higher values are inlined ones. */
  depth: number;
}

interface DwarfType {
  name: string | null;
  byteSize: number | null;
}

export interface DwarfProgram {
  functions: DwarfFunction[];
  types: Map<number, DwarfType>;
  /** Resolves a type reference through typedef-like chains. */
  typeOf(offset: number | null): DwarfType | null;
}

/** Decodes the frame base expression into the wasm local or global it names. */
export function frameBaseSlot(
  expression: Uint8Array | null,
): { kind: 'local' | 'global'; index: number } | null {
  if (!expression || expression.length < 3) return null;
  if (expression[0] !== DW_OP_WASM_location) return null;
  const kind = expression[1];
  const index = expression[2];
  if (kind === 0) return { kind: 'local', index };
  if (kind === 1) return { kind: 'global', index };
  return null;
}

/** Evaluates the simple location expressions Swift emits. */
export function evaluateLocation(expression: Uint8Array | null): VariableLocation {
  if (!expression || expression.length === 0) return { kind: 'unknown' };
  let scan: LocationScan = { result: { kind: 'unknown' }, pendingAddress: null, pos: 0 };
  while (scan.pos < expression.length) {
    const next = scanLocationOpcode(expression, scan);
    if (!next) return { kind: 'unknown' };
    scan = next;
  }
  return scan.result;
}

/** Where a location-expression scan stands between opcodes. */
interface LocationScan {
  result: VariableLocation;
  /** Address of the last DW_OP_addr, for a later DW_OP_plus. */
  pendingAddress: number | null;
  pos: number;
}

/** Applies one opcode; null means the location is not understood. */
function scanLocationOpcode(expression: Uint8Array, scan: LocationScan): LocationScan | null {
  const opcode = expression[scan.pos++];
  let pos = scan.pos;
  switch (opcode) {
    case DW_OP_fbreg: {
      const offset = readSleb(expression, pos);
      return {
        result: { kind: 'fbreg', offset: offset.value },
        pendingAddress: scan.pendingAddress,
        pos: pos + offset.length,
      };
    }
    case DW_OP_addr: {
      const address = u32(expression, pos);
      return {
        result: { kind: 'address', address },
        pendingAddress: address,
        pos: pos + 4,
      };
    }
    case DW_OP_WASM_location: {
      const kind = readUleb(expression, pos);
      pos += kind.length;
      if (kind.value === 0) {
        const index = readUleb(expression, pos);
        return {
          result: { kind: 'local', index: index.value },
          pendingAddress: scan.pendingAddress,
          pos: pos + index.length,
        };
      }
      // 0x3 is a linear-memory address based on a global (usually 0 in
      // statically linked wasm); the following DW_OP_addr carries the offset.
      const base = readUleb(expression, pos);
      return {
        result: { kind: 'unknown' },
        pendingAddress: scan.pendingAddress,
        pos: pos + base.length,
      };
    }
    case DW_OP_plus:
      return {
        result:
          scan.pendingAddress !== null
            ? { kind: 'address', address: scan.pendingAddress }
            : scan.result,
        pendingAddress: scan.pendingAddress,
        pos,
      };
    case DW_OP_stack_value:
      // Marks the expression as a value, not an address; nothing to change.
      return { ...scan, pos };
    default:
      // Any other opcode (deref, constants, ...) makes the location unknown.
      return null;
  }
}

/** Builds the semantic model (functions, variables, types) from parsed units. */
export function buildDwarfProgram(
  units: CompileUnit[],
  rangesSection: Uint8Array,
): DwarfProgram {
  const functions: DwarfFunction[] = [];
  const types = new Map<number, DwarfType>();

  const rangeOf = (die: Die, inherited: Range[]): Range[] => {
    const low = die.attrs.get(DW_AT_low_pc);
    const high = die.attrs.get(DW_AT_high_pc);
    if (low && high && typeof low.value === 'number' && typeof high.value === 'number') {
      // DW_FORM_addr high_pc is an absolute end; constant forms are offsets.
      const end = high.form === 0x01 ? high.value : low.value + high.value;
      return [{ low: low.value, high: end }];
    }
    const ranges = die.attrs.get(DW_AT_ranges);
    if (ranges && typeof ranges.value === 'number') {
      return readRanges(rangesSection, ranges.value);
    }
    return inherited;
  };

  const nameOf = (die: Die, inherited: string | null): string | null => {
    const name = die.attrs.get(DW_AT_name);
    if (name && typeof name.value === 'string') return name.value;
    const linkage = die.attrs.get(DW_AT_linkage_name);
    if (linkage && typeof linkage.value === 'string') return linkage.value;
    return inherited;
  };

  for (const unit of units) {
    // First pass: record every type DIE by offset.
    const visitTypes = (die: Die): void => {
      const name = die.attrs.get(DW_AT_name);
      const size = die.attrs.get(DW_AT_byte_size);
      types.set(die.offset, {
        name: name && typeof name.value === 'string' ? name.value : null,
        byteSize: size && typeof size.value === 'number' ? size.value : null,
      });
      for (const child of die.children) visitTypes(child);
    };
    for (const root of unit.dies) visitTypes(root);

    // Second pass: functions with their variables.
    interface Frame {
      fn: DwarfFunction;
      inherited: Range[];
      inheritedName: string | null;
    }

    /** Creates the function record for a subprogram DIE, if it has code. */
    const enterFunction = (die: Die, frames: Frame[], depth: number): Frame | null => {
      if (die.tag !== DW_TAG_subprogram && die.tag !== DW_TAG_inlined_subroutine) return null;
      if (die.attrs.get(DW_AT_declaration)?.value) return null;
      const parent = frames[frames.length - 1];
      const ranges = rangeOf(die, parent?.inherited ?? []);
      const name = nameOf(die, parent?.inheritedName ?? null);
      if (!name || (ranges.length === 0 && !die.attrs.has(DW_AT_frame_base))) return null;
      const fn: DwarfFunction = {
        name,
        ranges,
        frameBase: (die.attrs.get(DW_AT_frame_base)?.value as Uint8Array | undefined) ?? null,
        variables: [],
        depth,
      };
      functions.push(fn);
      return { fn, inherited: ranges, inheritedName: name };
    };

    /** Attaches a variable DIE to its enclosing function record. */
    const collectVariable = (die: Die, frames: Frame[]): void => {
      if (die.tag !== DW_TAG_variable && die.tag !== DW_TAG_formal_parameter) return;
      const owner = frames[frames.length - 1];
      const name = die.attrs.get(DW_AT_name);
      const location = die.attrs.get(DW_AT_location);
      if (!owner || !name || typeof name.value !== 'string' || !location) return;
      const declLine = die.attrs.get(DW_AT_decl_line);
      const type = die.attrs.get(DW_AT_type)?.value;
      owner.fn.variables.push({
        name: name.value,
        location: location.value instanceof Uint8Array ? location.value : null,
        typeOffset: typeof type === 'number' ? type : null,
        ranges: rangeOf(die, owner.inherited),
        declLine: typeof declLine?.value === 'number' ? declLine.value : null,
      });
    };

    const walk = (die: Die, frames: Frame[], depth: number): void => {
      const entered = enterFunction(die, frames, depth);
      collectVariable(die, frames);
      const nextFrames = entered ? [...frames, entered] : frames;
      const nextDepth = entered ? depth + 1 : depth;
      for (const child of die.children) walk(child, nextFrames, nextDepth);
    };
    for (const root of unit.dies) walk(root, [], 0);
  }

  const typeOf = (offset: number | null): DwarfType | null => {
    if (offset === null) return null;
    const type = types.get(offset) ?? null;
    return type;
  };

  return { functions, types, typeOf };
}

/** The innermost function whose range contains `address`. */
export function functionAt(program: DwarfProgram, address: number): DwarfFunction | null {
  let best: DwarfFunction | null = null;
  let bestSize = Infinity;
  for (const fn of program.functions) {
    for (const range of fn.ranges) {
      if (address < range.low || address >= range.high) continue;
      const size = range.high - range.low;
      if (size < bestSize) {
        best = fn;
        bestSize = size;
      }
    }
  }
  return best;
}

/** The outermost function whose range contains `address` (the wasm frame). */
export function outerFunctionAt(program: DwarfProgram, address: number): DwarfFunction | null {
  let best: DwarfFunction | null = null;
  let bestDepth = Infinity;
  for (const fn of program.functions) {
    for (const range of fn.ranges) {
      if (address < range.low || address >= range.high) continue;
      if (fn.depth < bestDepth) {
        best = fn;
        bestDepth = fn.depth;
      }
    }
  }
  return best;
}

/** Whether `address` is inside one of `ranges` (an empty list means always). */
function inRanges(ranges: Range[], address: number): boolean {
  if (ranges.length === 0) return true;
  return ranges.some((range) => address >= range.low && address < range.high);
}

/** All variables visible at `address` in `fn`, including nested blocks. */
export function variablesAt(fn: DwarfFunction, address: number): DwarfVariable[] {
  return fn.variables.filter((variable) => inRanges(variable.ranges, address));
}

