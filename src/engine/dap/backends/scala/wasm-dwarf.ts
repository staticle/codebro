/**
 * TeaVM DWARF address calibration for the wasm LLDB debugger.
 *
 * LLDB's wasm ObjectFile plugin maps the code section at file address 0 and
 * loads it at its file offset in the wasm module (`ObjectFileWasm.cpp`:
 * "A code address in DWARF for WebAssembly is the offset of an instruction
 * relative within the Code section"). WAMR reports a runtime PC as the
 * instruction's offset from the start of the module file, so the two agree
 * when every DWARF address is code-section-relative - the convention
 * clang/wasm-ld emits.
 *
 * TeaVM 0.12.3 is internally inconsistent: `.debug_info` (compile unit and
 * subprogram low/high PC, variable ranges) is code-section-relative, but
 * `.debug_line` addresses are module-absolute - each sequence starts from 0
 * and its first address operation already advances by the code section's file
 * offset plus the instruction offset. Breakpoints resolve through the line
 * table, so without calibration they are placed `codeOffset` bytes past the
 * real instruction and silently miss.
 *
 * `calibrateTeavmDwarf` decodes every line program, detects the absolute
 * convention, and re-encodes each sequence's first address operation with the
 * code section payload offset subtracted (later addresses in a sequence are
 * relative increments, so shifting the base shifts the whole sequence). It
 * returns the module unchanged when the line table is already
 * code-section-relative, and validates that every adjusted address falls
 * inside the code section.
 */

import { collectInstructionStarts, readUleb } from './wasm-code';

interface Section {
  /** File offset of the section's first byte (its id). */
  start: number;
  id: number;
  /** File offset of the section payload (after id and size). */
  offset: number;
  size: number;
  /** File offset just past the section payload. */
  end: number;
}

interface WasmLayout {
  /** File offset of the code section payload: DWARF address 0. */
  codeOffset: number;
  codeSize: number;
  sections: Section[];
}

function encodeUleb(value: number): number[] {
  const out: number[] = [];
  let remaining = value >>> 0;
  do {
    let byte = remaining & 0x7f;
    remaining >>>= 7;
    if (remaining !== 0) byte |= 0x80;
    out.push(byte);
  } while (remaining !== 0);
  return out;
}

/** Signed LEB128, as DW_LNS_advance_line operands use. */
function readSleb(bytes: Uint8Array, offset: number): { value: number; next: number } {
  let value = 0;
  let shift = 0;
  let cursor = offset;
  let byte: number;
  do {
    if (cursor >= bytes.length) throw new Error('truncated SLEB128 in the wasm module');
    byte = bytes[cursor++];
    value |= (byte & 0x7f) << shift;
    shift += 7;
  } while (byte & 0x80);
  if (shift < 32 && byte & 0x40) value |= -1 << shift;
  return { value, next: cursor };
}

function encodeSleb(value: number): number[] {
  const out: number[] = [];
  let remaining = value;
  for (;;) {
    const byte = remaining & 0x7f;
    remaining >>= 7;
    if ((remaining === 0 && (byte & 0x40) === 0) || (remaining === -1 && (byte & 0x40) !== 0)) {
      out.push(byte & 0xff);
      return out;
    }
    out.push((byte | 0x80) & 0xff);
  }
}

/** Reads the wasm section table (magic, version and every section header). */
function readWasmLayout(bytes: Uint8Array): WasmLayout {
  if (
    bytes.length < 8 ||
    bytes[0] !== 0x00 ||
    bytes[1] !== 0x61 ||
    bytes[2] !== 0x73 ||
    bytes[3] !== 0x6d
  ) {
    throw new Error('not a wasm module: missing the \\0asm magic');
  }
  const sections: Section[] = [];
  let offset = 8;
  while (offset < bytes.length) {
    const start = offset;
    const id = bytes[offset++];
    const size = readUleb(bytes, offset);
    offset = size.next;
    if (offset + size.value > bytes.length) throw new Error('truncated wasm section');
    sections.push({ start, id, offset, size: size.value, end: offset + size.value });
    offset += size.value;
  }
  const code = sections.find((section) => section.id === 10);
  if (!code) throw new Error('the wasm module has no code section');
  return { codeOffset: code.offset, codeSize: code.size, sections };
}

/** File offset and size of a custom section's content (after its name). */
function findCustomSection(
  bytes: Uint8Array,
  layout: WasmLayout,
  name: string,
): { offset: number; size: number } | undefined {
  const wanted = new TextEncoder().encode(name);
  for (const section of layout.sections) {
    if (section.id !== 0) continue;
    const nameLength = readUleb(bytes, section.offset);
    if (nameLength.value !== wanted.length) continue;
    let matches = true;
    for (let index = 0; index < wanted.length; index += 1) {
      if (bytes[nameLength.next + index] !== wanted[index]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return { offset: nameLength.next + nameLength.value, size: section.end - (nameLength.next + nameLength.value) };
    }
  }
  return undefined;
}

/** One decoded line-program instruction. */
interface Instruction {
  kind: 'extended' | 'standard' | 'special';
  opcode: number;
  /** Extended sub-opcode. */
  subOpcode?: number;
  /** Operands of a standard opcode, as unsigned values. */
  operands?: number[];
  /** Payload of an extended opcode after the sub-opcode. */
  payload?: number[];
  /** Address this instruction establishes when it is a sequence's first address op. */
  addressAdvance?: number;
}

interface LineUnit {
  /** Bytes from the unit start through the end of the header. */
  prefix: number[];
  instructions: Instruction[];
  addressSize: number;
  minInstructionLength: number;
  lineBase: number;
  lineRange: number;
  opcodeBase: number;
}

function decodeLineUnit(
  bytes: Uint8Array,
  view: DataView,
  start: number,
  end: number,
): { unit: LineUnit; next: number } {
  let offset = start;
  const unitLength = view.getUint32(offset, true);
  offset += 4;
  let dwarf64 = false;
  let length = unitLength;
  if (unitLength === 0xffffffff) {
    dwarf64 = true;
    length = Number(view.getBigUint64(offset, true));
    offset += 8;
  }
  if (length === 0) {
    return { unit: emptyLineUnit(Array.from(bytes.subarray(start, offset))), next: offset };
  }
  const unitEnd = offset + length;
  if (unitEnd > end) throw new Error('truncated DWARF line program');
  const version = view.getUint16(offset, true);
  offset += 2;
  let addressSize = 4;
  if (version >= 5) {
    addressSize = view.getUint8(offset);
    offset += 2; // address size, segment selector size
  }
  const headerLength = dwarf64
    ? Number(view.getBigUint64(offset, true))
    : view.getUint32(offset, true);
  offset += dwarf64 ? 8 : 4;
  const programStart = offset + headerLength;
  if (programStart > unitEnd) throw new Error('invalid DWARF line header length');
  const minInstructionLength = view.getUint8(offset);
  offset += 1;
  if (version >= 4) offset += 1; // maximum_operations_per_instruction
  offset += 1; // default_is_stmt
  const lineBase = view.getInt8(offset);
  offset += 1;
  const lineRange = view.getUint8(offset);
  offset += 1;
  const opcodeBase = view.getUint8(offset);
  offset += 1;
  const standardLengths: number[] = [];
  for (let opcode = 1; opcode < opcodeBase; opcode += 1) {
    standardLengths.push(view.getUint8(offset));
    offset += 1;
  }
  const prefix = Array.from(bytes.subarray(start, programStart));
  return {
    unit: {
      prefix,
      instructions: decodeLineInstructions(
        bytes,
        view,
        programStart,
        unitEnd,
        opcodeBase,
        standardLengths,
      ),
      addressSize,
      minInstructionLength,
      lineBase,
      lineRange,
      opcodeBase,
    },
    next: unitEnd,
  };
}

/** A unit with no program bytes: only the defaults the state machine needs. */
function emptyLineUnit(prefix: number[]): LineUnit {
  return {
    prefix,
    instructions: [],
    addressSize: 4,
    minInstructionLength: 1,
    lineBase: 0,
    lineRange: 1,
    opcodeBase: 1,
  };
}

/** Decodes the line-program instruction stream between two offsets. */
function decodeLineInstructions(
  bytes: Uint8Array,
  view: DataView,
  start: number,
  end: number,
  opcodeBase: number,
  standardLengths: number[],
): Instruction[] {
  const instructions: Instruction[] = [];
  let offset = start;
  while (offset < end) {
    const opcode = view.getUint8(offset);
    offset += 1;
    if (opcode === 0) {
      const decoded = decodeExtendedInstruction(bytes, view, offset, end);
      instructions.push(decoded.instruction);
      offset = decoded.next;
      continue;
    }
    if (opcode < opcodeBase) {
      const decoded = decodeStandardInstruction(
        bytes,
        view,
        opcode,
        standardLengths[opcode - 1] ?? 0,
        offset,
      );
      instructions.push(decoded.instruction);
      offset = decoded.next;
      continue;
    }
    instructions.push({ kind: 'special', opcode });
  }
  return instructions;
}

/** One `DW_LNE_*` instruction: its sub-opcode and payload. */
function decodeExtendedInstruction(
  bytes: Uint8Array,
  view: DataView,
  start: number,
  end: number,
): { instruction: Instruction; next: number } {
  const extendedLength = readUleb(bytes, start);
  const payloadStart = extendedLength.next;
  const extendedEnd = payloadStart + extendedLength.value;
  if (extendedEnd > end) throw new Error('truncated DWARF extended opcode');
  const subOpcode = view.getUint8(payloadStart);
  const payload = Array.from(bytes.subarray(payloadStart + 1, extendedEnd));
  return { instruction: { kind: 'extended', opcode: 0, subOpcode, payload }, next: extendedEnd };
}

/** One `DW_LNS_*` instruction with its operands read by their DWARF forms. */
function decodeStandardInstruction(
  bytes: Uint8Array,
  view: DataView,
  opcode: number,
  count: number,
  start: number,
): { instruction: Instruction; next: number } {
  const operands: number[] = [];
  let offset = start;
  for (let operand = 0; operand < count; operand += 1) {
    if (opcode === 9) {
      // DW_LNS_fixed_advance_pc carries a uhalf.
      operands.push(view.getUint16(offset, true));
      offset += 2;
    } else if (opcode === 3) {
      // DW_LNS_advance_line carries a signed LEB128.
      const value = readSleb(bytes, offset);
      operands.push(value.value);
      offset = value.next;
    } else {
      const value = readUleb(bytes, offset);
      operands.push(value.value);
      offset = value.next;
    }
  }
  return { instruction: { kind: 'standard', opcode, operands }, next: offset };
}

/** Address delta a special opcode applies, mirroring the DWARF state machine. */
function specialAddressAdvance(opcode: number, unit: LineUnit): number {
  return Math.floor((opcode - unit.opcodeBase) / unit.lineRange) * unit.minInstructionLength;
}

/** Address delta of DW_LNS_const_add_pc (special opcode 255's advance). */
function constAddPcAdvance(unit: LineUnit): number {
  return Math.floor((255 - unit.opcodeBase) / unit.lineRange) * unit.minInstructionLength;
}

/** Address delta one instruction applies to the line-program state. */
function addressAdvance(
  instruction: Instruction,
  unit: LineUnit,
  address: number,
): number | undefined {
  switch (instruction.kind) {
    case 'extended':
      return extendedAddressAdvance(instruction, address);
    case 'standard':
      return standardAddressAdvance(instruction, unit);
    default:
      return specialAddressAdvance(instruction.opcode, unit);
  }
}

/** Address delta of an extended opcode (`DW_LNE_*`). */
function extendedAddressAdvance(instruction: Instruction, address: number): number | undefined {
  if (instruction.subOpcode !== 2) return undefined;
  return (payloadValue(instruction.payload ?? []) - address) >>> 0;
}

/** Address delta of a standard opcode (`DW_LNS_*`). */
function standardAddressAdvance(instruction: Instruction, unit: LineUnit): number | undefined {
  if (instruction.opcode === 2) return instruction.operands?.[0] ?? 0;
  if (instruction.opcode === 8) return constAddPcAdvance(unit);
  if (instruction.opcode === 9) return instruction.operands?.[0] ?? 0;
  return undefined;
}

/** Whether the instruction emits a line-table row. */
function isRowInstruction(instruction: Instruction): boolean {
  return (
    instruction.kind === 'special' ||
    (instruction.kind === 'standard' && instruction.opcode === 1)
  );
}

interface SimulatedUnit {
  /** First address of every sequence, after the base adjustment. */
  sequenceStarts: number[];
  /** Address of every row, in program order. */
  rowAddresses: number[];
}

/** Runs the line state machine, recording sequence bases and row addresses. */
function simulateUnit(unit: LineUnit, adjustment: number): SimulatedUnit {
  const sequenceStarts: number[] = [];
  const rowAddresses: number[] = [];
  let address = 0;
  let needsBase = true;
  for (const instruction of unit.instructions) {
    if (instruction.kind === 'extended' && instruction.subOpcode === 1) {
      // end_sequence: the next instruction starts a new sequence at 0.
      address = 0;
      needsBase = true;
      continue;
    }
    const advance = addressAdvance(instruction, unit, address);
    if (advance !== undefined) {
      let delta = advance;
      if (needsBase) {
        delta = (advance + adjustment) >>> 0;
        sequenceStarts.push((address + delta) >>> 0);
        needsBase = false;
      }
      address = (address + delta) >>> 0;
    }
    if (isRowInstruction(instruction)) rowAddresses.push(address);
  }
  return { sequenceStarts, rowAddresses };
}

/** First instruction start in `[address, bound)`, else the one before. */
function snapForward(starts: Uint32Array, address: number, bound: number): number {
  if (starts.length === 0) return address;
  let low = 0;
  let high = starts.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (starts[middle] < address) low = middle + 1;
    else high = middle;
  }
  if (low < starts.length && starts[low] < bound) return starts[low];
  // No boundary ahead inside the row's span: leave the address alone rather
  // than moving a breakpoint backwards onto an unrelated instruction.
  return address;
}

function emitInstruction(output: number[], instruction: Instruction): void {
  if (instruction.kind === 'extended') {
    const payload = instruction.payload ?? [];
    output.push(0, ...encodeUleb(payload.length + 1), instruction.subOpcode ?? 0, ...payload);
  } else if (instruction.kind === 'standard') {
    output.push(instruction.opcode);
    for (const operand of instruction.operands ?? []) {
      if (instruction.opcode === 9) {
        output.push(operand & 0xff, (operand >> 8) & 0xff);
      } else if (instruction.opcode === 3) {
        output.push(...encodeSleb(operand));
      } else {
        output.push(...encodeUleb(operand));
      }
    }
  } else {
    output.push(instruction.opcode);
  }
}

/** Emits one row, first correcting its address forward onto a boundary. */
function emitRow(
  output: number[],
  instruction: Instruction,
  unit: LineUnit,
  address: number,
  target: number,
): number {
  if (target > address) {
    output.push(2, ...encodeUleb(target - address));
    address = target;
  }
  if (instruction.kind === 'special') {
    const adjusted = instruction.opcode - unit.opcodeBase;
    const lineDelta = unit.lineBase + (adjusted % unit.lineRange);
    if (lineDelta !== 0) output.push(3, ...encodeSleb(lineDelta));
  }
  output.push(1); // DW_LNS_copy
  return address;
}

/** Emits one address operation with `delta` already calibrated. */
function emitAddressOperation(
  output: number[],
  instruction: Instruction,
  address: number,
  delta: number,
): number {
  if (instruction.kind === 'extended' && instruction.subOpcode === 2) {
    // Fixed-width address payload.
    const value = (address + delta) >>> 0;
    const size = instruction.payload?.length ?? 4;
    const payload: number[] = [];
    let remaining = value;
    for (let byte = 0; byte < size; byte += 1) {
      payload.push(remaining & 0xff);
      remaining = Math.floor(remaining / 256);
    }
    output.push(0, ...encodeUleb(size + 1), 2, ...payload);
  } else if (instruction.kind === 'standard' && instruction.opcode === 9) {
    output.push(9, delta & 0xff, (delta >> 8) & 0xff);
  } else if (
    instruction.kind === 'standard' &&
    (instruction.opcode === 2 || instruction.opcode === 8)
  ) {
    // const_add_pc becomes the equivalent explicit advance.
    output.push(2, ...encodeUleb(delta));
  } else {
    emitInstruction(output, instruction);
  }
  return (address + delta) >>> 0;
}

/** Rewrites the unit's length field and returns the re-encoded unit. */
function finishUnit(prefix: number[], output: number[]): number[] {
  const rewritten = [...prefix];
  const dwarf64 =
    rewritten[0] === 0xff && rewritten[1] === 0xff && rewritten[2] === 0xff && rewritten[3] === 0xff;
  const lengthFieldSize = dwarf64 ? 12 : 4;
  const length = rewritten.length - lengthFieldSize + output.length;
  if (dwarf64) {
    const view = new DataView(new ArrayBuffer(8));
    view.setBigUint64(0, BigInt(length), true);
    for (let index = 0; index < 8; index += 1) rewritten[4 + index] = view.getUint8(index);
  } else {
    const view = new DataView(new ArrayBuffer(4));
    view.setUint32(0, length, true);
    for (let index = 0; index < 4; index += 1) rewritten[index] = view.getUint8(index);
  }
  return [...rewritten, ...output];
}

/**
 * Re-encodes a unit with the sequence bases shifted by `adjustment` and every
 * row moved forward onto an instruction start. Special opcodes are expanded
 * into explicit advance_line + copy pairs so their address can be corrected.
 * Rows never move backwards, so every inserted correction is a plain
 * non-wrapping DW_LNS_advance_pc.
 */
function rewriteLineUnit(
  unit: LineUnit,
  adjustment: number,
  starts: Uint32Array,
  planned: number[],
): number[] {
  let row = 0;
  const output: number[] = [];
  let address = 0;
  let needsBase = true;
  for (const instruction of unit.instructions) {
    if (instruction.kind === 'extended' && instruction.subOpcode === 1) {
      emitInstruction(output, instruction);
      address = 0;
      needsBase = true;
      continue;
    }
    if (isRowInstruction(instruction)) {
      if (instruction.kind === 'special') needsBase = false;
      const bound = planned[row + 1] ?? 0xffffffff;
      address = emitRow(output, instruction, unit, address, snapForward(starts, address, bound));
      row += 1;
      continue;
    }
    const advance = addressAdvance(instruction, unit, address);
    if (advance === undefined) {
      emitInstruction(output, instruction);
      continue;
    }
    let delta = advance;
    if (needsBase) {
      delta = (advance + adjustment) >>> 0;
      needsBase = false;
    }
    address = emitAddressOperation(output, instruction, address, delta);
  }
  return finishUnit(unit.prefix, output);
}

/** Little-endian integer from a fixed-width byte payload. */
function payloadValue(payload: number[]): number {
  let value = 0;
  for (let index = payload.length - 1; index >= 0; index -= 1) {
    value = value * 256 + (payload[index] ?? 0);
  }
  return value >>> 0;
}

interface DwarfCalibration {
  /** The (possibly rewritten) module bytes. */
  module: Uint8Array;
  /** Constant subtracted from every line-table sequence base; 0 when none. */
  adjustment: number;
  sequences: number;
}

/**
 * Normalizes TeaVM's module-absolute `.debug_line` addresses to the
 * code-section-relative convention LLDB and WAMR share.
 *
 * The adjustment is chosen from the module itself: when every sequence base
 * is at or above the code section's file offset, the table is module-absolute
 * and the code offset is subtracted; otherwise it already is relative and the
 * module is returned untouched. Every calibrated address must land inside the
 * code section or the module is rejected instead of silently mis-mapping.
 */
export function calibrateTeavmDwarf(module: Uint8Array): DwarfCalibration {
  const layout = readWasmLayout(module);
  const debugLine = findCustomSection(module, layout, '.debug_line');
  if (!debugLine || debugLine.size === 0) {
    return { module, adjustment: 0, sequences: 0 };
  }
  const units = decodeLineUnits(module, debugLine);
  const starts = units.flatMap((unit) => simulateUnit(unit, 0).sequenceStarts);
  if (starts.length === 0) return { module, adjustment: 0, sequences: 0 };
  const adjustment = calibrationAdjustment(layout, starts);
  if (adjustment === 0) return { module, adjustment: 0, sequences: starts.length };
  const simulated = units.map((unit) => simulateUnit(unit, adjustment));
  validateCalibratedStarts(starts, adjustment, layout);
  const instructionStarts = collectInstructionStarts(module, layout.codeOffset, layout.codeSize);
  const content: number[] = [];
  units.forEach((unit, index) => {
    content.push(...rewriteLineUnit(unit, adjustment, instructionStarts, simulated[index].rowAddresses));
  });
  const calibrated = rebuildWithDebugLine(module, layout, debugLine, content);
  // The debug sections follow the code section, so the code offset must not move.
  if (readWasmLayout(calibrated).codeOffset !== layout.codeOffset) {
    throw new Error('TeaVM DWARF calibration shifted the code section');
  }
  return { module: calibrated, adjustment, sequences: starts.length };
}

/** Decodes every line-program unit of a `.debug_line` section. */
function decodeLineUnits(
  module: Uint8Array,
  debugLine: { offset: number; size: number },
): LineUnit[] {
  const view = new DataView(module.buffer, module.byteOffset, module.byteLength);
  const units: LineUnit[] = [];
  const end = debugLine.offset + debugLine.size;
  let offset = debugLine.offset;
  while (offset < end) {
    const decoded = decodeLineUnit(module, view, offset, end);
    units.push(decoded.unit);
    offset = decoded.next;
  }
  return units;
}

/** The sequence-base adjustment, or 0 when the table is already relative. */
function calibrationAdjustment(layout: WasmLayout, starts: number[]): number {
  const minimum = Math.min(...starts);
  return layout.codeOffset > 0 && minimum >= layout.codeOffset ? -layout.codeOffset : 0;
}

/** Fails when a calibrated sequence base leaves the code section. */
function validateCalibratedStarts(starts: number[], adjustment: number, layout: WasmLayout): void {
  for (const start of starts) {
    const value = (start + adjustment) >>> 0;
    if (value > layout.codeSize) {
      throw new Error(
        `TeaVM DWARF calibration overflowed the code section: ${start.toString(16)} ` +
          `- ${layout.codeOffset.toString(16)} = ${value.toString(16)} > ${layout.codeSize.toString(16)}`,
      );
    }
  }
}

/** Rebuilds the module with a rewritten `.debug_line` payload. */
function rebuildWithDebugLine(
  module: Uint8Array,
  layout: WasmLayout,
  debugLine: { offset: number; size: number },
  content: number[],
): Uint8Array {
  const targetSection = layout.sections.find(
    (section) =>
      section.id === 0 && section.offset <= debugLine.offset && debugLine.offset < section.end,
  );
  if (!targetSection) throw new Error('lost the .debug_line section while calibrating');
  const nameLength = readUleb(module, targetSection.offset);
  const name = Array.from(module.subarray(nameLength.next, debugLine.offset));
  const chunks: Uint8Array[] = [Uint8Array.of(0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00)];
  for (const section of layout.sections) {
    if (section !== targetSection) {
      chunks.push(module.subarray(section.start, section.end));
      continue;
    }
    const payload = [...encodeUleb(name.length), ...name, ...content];
    chunks.push(Uint8Array.from([0, ...encodeUleb(payload.length), ...payload]));
  }
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const calibrated = new Uint8Array(total);
  let written = 0;
  for (const chunk of chunks) {
    calibrated.set(chunk, written);
    written += chunk.length;
  }
  return calibrated;
}
