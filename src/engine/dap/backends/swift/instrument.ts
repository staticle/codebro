/**
 * Wasm instrumentation for the Swift debugger.
 *
 * The compiled program carries DWARF but no debugger hooks, so this module
 * rewrites it: one `__codebro.hook(site, frameBase)` import is appended to the
 * import section, and at every requested code address (a DWARF line-table
 * statement address) the rewriter inserts
 *
 *     i32.const <site>; local.get <frame base>; call <hook>
 *
 * The hook is a JS function, so a stop is a normal JS call from inside wasm and
 * the DAP shell can serve requests while the program is blocked.
 *
 * Appending one function import shifts every defined function index by one, so
 * the rewriter also remaps the indices in call/ref.func immediates, exports,
 * the start entry, element segments and the name section. Every rewrite is
 * recorded in an `AddressMap` so V8 stack offsets (module file offsets in the
 * instrumented binary) can be translated back to the DWARF address space.
 */
import {
  concat,
  encodeSleb,
  encodeUleb,
  encodeWasmName,
  readSleb,
  readUleb,
  readWasmName,
} from './leb';

/* --------------------------------- sections -------------------------------- */

export interface RawSection {
  id: number;
  /** Set for custom sections (payload after the name is `content`). */
  name?: string;
  content: Uint8Array;
}

const SECTION_IMPORT = 2;
const SECTION_EXPORT = 7;
const SECTION_START = 8;
const SECTION_ELEMENT = 9;
const SECTION_CODE = 10;
const SECTION_GLOBAL = 6;
const SECTION_TYPE = 1;

export function parseSections(bytes: Uint8Array): RawSection[] {
  if (bytes[0] !== 0x00 || bytes[1] !== 0x61 || bytes[2] !== 0x73 || bytes[3] !== 0x6d) {
    throw new Error('Not a wasm module');
  }
  const sections: RawSection[] = [];
  let pos = 8;
  while (pos < bytes.length) {
    const id = bytes[pos++];
    const size = readUleb(bytes, pos);
    pos += size.length;
    const payload = bytes.subarray(pos, pos + size.value);
    pos += size.value;
    if (id === 0) {
      const name = readWasmName(payload, 0);
      sections.push({ id, name: name.value, content: payload.subarray(name.length) });
    } else {
      sections.push({ id, content: payload });
    }
  }
  return sections;
}

/* ------------------------------ instruction scan ----------------------------- */

interface FunctionIndexRef {
  /** Offset of the immediate inside the scanned bytes. */
  position: number;
  length: number;
  value: number;
}

/** Reads a block type (s33) and returns the next position. */
function skipBlockType(bytes: Uint8Array, pos: number): number {
  const first = bytes[pos];
  pos += 1;
  if (first === 0x40 || (first >= 0x6b && first <= 0x7f)) return pos;
  let byte = first;
  while (byte & 0x80) {
    byte = bytes[pos];
    pos += 1;
  }
  return pos;
}

function skipMemarg(bytes: Uint8Array, pos: number): number {
  const align = readUleb(bytes, pos);
  pos += align.length;
  const offset = readUleb(bytes, pos);
  return pos + offset.length;
}

/** How the immediate of an opcode is laid out. */
type Immediate =
  | 'none'
  | 'blocktype'
  | 'uleb'
  | 'sleb'
  | 'br_table'
  | 'call'
  | 'call_indirect'
  | 'memarg'
  | 'memory-index'
  | 'f32'
  | 'f64'
  | 'select-types'
  | 'heaptype'
  | 'ref-func'
  | 'fc';

const OPCODE_IMMEDIATES: Record<number, Immediate> = {
  0x02: 'blocktype',
  0x03: 'blocktype',
  0x04: 'blocktype',
  0x0c: 'uleb',
  0x0d: 'uleb',
  0x0e: 'br_table',
  0x10: 'call',
  0x11: 'call_indirect',
  0x12: 'uleb',
  0x13: 'call_indirect',
  0x14: 'uleb',
  0x15: 'uleb',
  0x1c: 'select-types',
  0x20: 'uleb',
  0x21: 'uleb',
  0x22: 'uleb',
  0x23: 'uleb',
  0x24: 'uleb',
  0x25: 'uleb',
  0x26: 'uleb',
  0x3f: 'memory-index',
  0x40: 'memory-index',
  0x41: 'sleb',
  0x42: 'sleb',
  0x43: 'f32',
  0x44: 'f64',
  0xd0: 'heaptype',
  0xd2: 'ref-func',
  0xfc: 'fc',
};

// Every load/store (0x28-0x3e) carries a memarg.
for (let opcode = 0x28; opcode <= 0x3e; opcode++) OPCODE_IMMEDIATES[opcode] = 'memarg';

/** Opcodes with no immediates: control markers, stack ops and numerics. */
function isPlainOpcode(opcode: number): boolean {
  if (opcode <= 0x05 || opcode === 0x0b || opcode === 0x0f || opcode === 0x1a || opcode === 0x1b || opcode === 0xd1) {
    return true;
  }
  return opcode >= 0x45 && opcode <= 0xc4;
}

function immediateOf(opcode: number): Immediate {
  const known = OPCODE_IMMEDIATES[opcode];
  if (known) return known;
  if (isPlainOpcode(opcode)) return 'none';
  throw new Error(`Unsupported wasm opcode 0x${opcode.toString(16)}`);
}

/** Skips the immediate of a 0xfc-prefixed instruction. */
function skipPrefixed(bytes: Uint8Array, pos: number): number {
  const sub = readUleb(bytes, pos);
  pos += sub.length;
  if (sub.value <= 7) return pos; // trunc_sat: no immediates
  if (sub.value === 8) return pos + readUleb(bytes, pos).length + 1; // memory.init
  if (sub.value === 10) return pos + 2; // memory.copy
  if (sub.value === 11) return pos + 1; // memory.fill
  if (sub.value === 12 || sub.value === 14) {
    pos += readUleb(bytes, pos).length; // table.init / table.copy
  }
  return pos + readUleb(bytes, pos).length; // data.drop, elem.drop, table.grow/size/fill
}

/**
 * Decodes one instruction at `pos` and returns where the next one starts.
 * Function-index immediates are read separately by `functionIndexAt`.
 */
function skipInstruction(bytes: Uint8Array, pos: number): number {
  const opcode = bytes[pos];
  let cursor = pos + 1;
  switch (immediateOf(opcode)) {
    case 'none':
      break;
    case 'blocktype':
      cursor = skipBlockType(bytes, cursor);
      break;
    case 'uleb':
      cursor += readUleb(bytes, cursor).length;
      break;
    case 'sleb':
      cursor += readSleb(bytes, cursor).length;
      break;
    case 'br_table': {
      const count = readUleb(bytes, cursor);
      cursor += count.length;
      for (let index = 0; index <= count.value; index++) {
        cursor += readUleb(bytes, cursor).length;
      }
      break;
    }
    case 'call':
    case 'ref-func':
      cursor += readUleb(bytes, cursor).length;
      break;
    case 'call_indirect':
      cursor += readUleb(bytes, cursor).length;
      cursor += readUleb(bytes, cursor).length;
      break;
    case 'memarg':
      cursor = skipMemarg(bytes, cursor);
      break;
    case 'memory-index':
      cursor += 1;
      break;
    case 'f32':
      cursor += 4;
      break;
    case 'f64':
      cursor += 8;
      break;
    case 'select-types': {
      const count = readUleb(bytes, cursor);
      cursor += count.length + count.value;
      break;
    }
    case 'heaptype': {
      // A one-byte valtype or an s33 type index.
      let byte = bytes[cursor];
      cursor += 1;
      while (byte & 0x80) {
        byte = bytes[cursor];
        cursor += 1;
      }
      break;
    }
    case 'fc':
      cursor = skipPrefixed(bytes, cursor);
      break;
  }
  return cursor;
}

/** The function index immediate of a call/ref.func at `pos`, if any. */
function functionIndexAt(bytes: Uint8Array, pos: number): FunctionIndexRef | null {
  const opcode = bytes[pos];
  if (opcode !== 0x10 && opcode !== 0xd2) return null;
  const target = readUleb(bytes, pos + 1);
  return { position: pos + 1, length: target.length, value: target.value };
}

/* -------------------------------- address map -------------------------------- */

interface Edit {
  /** Position in the original code payload. */
  original: number;
  oldLength: number;
  newLength: number;
}

/** Length of the ULEB128 encoding of `value`. */
function ulebLength(value: number): number {
  let length = 1;
  let rest = value >>> 0;
  while (rest >= 0x80) {
    rest >>>= 7;
    length += 1;
  }
  return length;
}

/** Writes `value` as ULEB128 at `offset`; returns the number of bytes written. */
function writeUleb(out: Uint8Array, offset: number, value: number): number {
  let rest = value >>> 0;
  let pos = offset;
  do {
    let byte = rest & 0x7f;
    rest >>>= 7;
    if (rest !== 0) byte |= 0x80;
    out[pos++] = byte;
  } while (rest !== 0);
  return pos - offset;
}

/**
 * Maps between the original DWARF address space (code payload offsets) and
 * the instrumented module's offsets after insertions and re-encoded immediates.
 */
class AddressMap {
  private edits: Edit[] = [];
  private sorted = false;

  add(edit: Edit): void {
    this.edits.push(edit);
    this.sorted = false;
  }

  private ordered(): Edit[] {
    if (!this.sorted) {
      this.edits.sort((left, right) => left.original - right.original);
      this.sorted = true;
    }
    return this.edits;
  }

  /** Instrumented offset of an original address (start of any edit at it). */
  newAddressOf(original: number): number {
    let shift = 0;
    for (const edit of this.ordered()) {
      if (original < edit.original) break;
      if (edit.oldLength === 0) {
        shift += edit.newLength;
        continue;
      }
      if (original >= edit.original + edit.oldLength) {
        shift += edit.newLength - edit.oldLength;
        continue;
      }
      return edit.original + shift;
    }
    return original + shift;
  }

  /** Original address for an instrumented offset; offsets inside an edit map to its start. */
  originalAddress(instrumented: number): number {
    let shift = 0;
    for (const edit of this.ordered()) {
      const newStart = edit.original + shift;
      if (instrumented < newStart) return instrumented - shift;
      if (instrumented < newStart + edit.newLength) return edit.original;
      shift += edit.newLength - edit.oldLength;
    }
    return instrumented - shift;
  }
}

/* ------------------------------- instrumentation ------------------------------ */

/** One requested probe: a code address and what it represents. */
export interface ProbeRequest {
  /** DWARF code address (code-section payload offset). */
  address: number;
  line: number;
  /** Frame base wasm local, when the enclosing function has one. */
  frameBaseLocal?: number | null;
  /** Frame base wasm global, when the function uses one instead. */
  frameBaseGlobal?: number | null;
}

/** A probe placed in the instrumented module. */
export interface InstrumentedProbe extends ProbeRequest {
  id: number;
}

export interface InstrumentedModule {
  bytes: Uint8Array;
  probes: InstrumentedProbe[];
  /** Module file offset of the instrumented code section payload. */
  codeStart: number;
  addressMap: AddressMap;
  /** Index of the `__codebro.hook` import in the instrumented module. */
  hookIndex: number;
}

const HOOK_MODULE = '__codebro';
const HOOK_NAME = 'hook';
const HOOK_PARAMS = [0x7f, 0x7f]; // (i32, i32) -> ()

/** The function type a hook import needs: (i32, i32) -> (). */
interface TypeEntry {
  start: number;
  end: number;
  params: number[];
  results: number[];
}

function parseTypeSection(content: Uint8Array): TypeEntry[] {
  const count = readUleb(content, 0);
  let pos = count.length;
  const entries: TypeEntry[] = [];
  for (let index = 0; index < count.value; index++) {
    const start = pos;
    const form = content[pos++];
    if (form !== 0x60) throw new Error(`Unexpected wasm type form 0x${form.toString(16)}`);
    const params = readUleb(content, pos);
    pos += params.length;
    const paramTypes: number[] = [];
    for (let param = 0; param < params.value; param++) paramTypes.push(content[pos++]);
    const results = readUleb(content, pos);
    pos += results.length;
    const resultTypes: number[] = [];
    for (let result = 0; result < results.value; result++) resultTypes.push(content[pos++]);
    entries.push({ start, end: pos, params: paramTypes, results: resultTypes });
  }
  return entries;
}

/** Appends a probe call at `position` and records the insertion. */
function probeBytes(probe: InstrumentedProbe, hookIndex: number): Uint8Array {
  const chunks: Uint8Array[] = [Uint8Array.of(0x41), encodeSleb(probe.id)];
  if (probe.frameBaseLocal !== null && probe.frameBaseLocal !== undefined) {
    chunks.push(Uint8Array.of(0x20), encodeUleb(probe.frameBaseLocal));
  } else if (probe.frameBaseGlobal !== null && probe.frameBaseGlobal !== undefined) {
    chunks.push(Uint8Array.of(0x23), encodeUleb(probe.frameBaseGlobal));
  } else {
    chunks.push(Uint8Array.of(0x41, 0x00));
  }
  chunks.push(Uint8Array.of(0x10), encodeUleb(hookIndex));
  return concat(chunks);
}

/**
 * Instruments `bytes` with a probe at every request.
 *
 * Addresses are DWARF code addresses (offsets from the code section payload)
 * and must land on instruction boundaries.
 */
export function instrumentModule(bytes: Uint8Array, requests: ProbeRequest[]): InstrumentedModule {
  const sections = parseSections(bytes);
  const addressMap = new AddressMap();
  const probes: InstrumentedProbe[] = requests
    .slice()
    .sort((left, right) => left.address - right.address)
    .map((request, index) => ({ ...request, id: index + 1 }));
  const probesByAddress = new Map<number, InstrumentedProbe>();
  for (const probe of probes) probesByAddress.set(probe.address, probe);

  const typeSection = sections.find((section) => section.id === SECTION_TYPE);
  if (!typeSection) throw new Error('The program has no type section');
  const types = parseTypeSection(typeSection.content);
  let hookTypeIndex = types.findIndex(
    (entry) =>
      entry.params.length === HOOK_PARAMS.length &&
      entry.params.every((param, index) => param === HOOK_PARAMS[index]) &&
      entry.results.length === 0,
  );
  let typeContent = typeSection.content;
  if (hookTypeIndex < 0) {
    hookTypeIndex = types.length;
    typeContent = concat([
      typeContent,
      Uint8Array.of(0x60, HOOK_PARAMS.length, ...HOOK_PARAMS, 0x00),
    ]);
    typeContent = withCount(typeContent, types.length + 1);
  }

  const importSection = sections.find((section) => section.id === SECTION_IMPORT);
  if (!importSection) throw new Error('The program has no import section');
  const importContent = importSection.content;
  const importCount = readUleb(importContent, 0).value;
  const functionImportCount = countFunctionImports(importContent, importCount);
  const hookIndex = functionImportCount;
  const remap = (index: number): number => (index >= functionImportCount ? index + 1 : index);
  const newImportEntry = concat([
    encodeWasmName(HOOK_MODULE),
    encodeWasmName(HOOK_NAME),
    Uint8Array.of(0x00),
    encodeUleb(hookTypeIndex),
  ]);
  const newImportContent = concat([withCount(importContent, importCount + 1), newImportEntry]);

  let codeStart = 0;
  const output: Uint8Array[] = [];
  let fileOffset = 8;

  const emitSection = (id: number, content: Uint8Array): void => {
    if (id === SECTION_CODE) codeStart = fileOffset + 1 + encodeUleb(content.length).length;
    output.push(Uint8Array.of(id), encodeUleb(content.length), content);
    fileOffset += 1 + encodeUleb(content.length).length + content.length;
  };

  for (const section of sections) {
    emitSection(section.id, rebuildSection(section));
  }

  /** The section's content after every index and probe rewrite. */
  function rebuildSection(section: RawSection): Uint8Array {
    switch (section.id) {
      case SECTION_TYPE:
        return typeContent;
      case SECTION_IMPORT:
        return newImportContent;
      case SECTION_EXPORT:
        return remapIndexedSection(section.content, remap, () => true);
      case SECTION_START:
        return encodeUleb(remap(readUleb(section.content, 0).value));
      case SECTION_ELEMENT:
        return remapElementSection(section.content, remap);
      case SECTION_GLOBAL:
        return remapGlobalSection(section.content, remap);
      case SECTION_CODE:
        return rebuildCode(section.content, probesByAddress, hookIndex, addressMap, remap);
      case 0:
        return section.name === 'name'
          ? concat([encodeWasmName('name'), remapNameSection(section.content, remap)])
          : concat([encodeWasmName(section.name ?? ''), section.content]);
      default:
        return section.content;
    }
  }

  return {
    bytes: concat([Uint8Array.of(0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00), ...output]),
    probes,
    codeStart,
    addressMap,
    hookIndex,
  };
}

/** Replaces a vector's count with `count` (the vector's first LEB). */
function withCount(content: Uint8Array, count: number): Uint8Array {
  const existing = readUleb(content, 0);
  return concat([encodeUleb(count), content.subarray(existing.length)]);
}

/** Counts the function imports in an import section's content. */
function countFunctionImports(content: Uint8Array, count: number): number {
  let functionImports = 0;
  let pos = readUleb(content, 0).length;
  for (let index = 0; index < count; index++) {
    pos += readWasmName(content, pos).length;
    pos += readWasmName(content, pos).length;
    const kind = content[pos++];
    if (kind === 0) {
      functionImports += 1;
      pos += readUleb(content, pos).length;
    } else if (kind === 1) {
      pos += 1;
      pos += readUleb(content, pos).length;
    } else if (kind === 2) {
      pos += readUleb(content, pos).length;
      pos += readUleb(content, pos).length;
    } else if (kind === 3) {
      pos += 1;
      pos += readUleb(content, pos).length;
    }
  }
  return functionImports;
}

/** Rewrites function indices in a section whose entries end with a uleb index. */
function remapIndexedSection(
  content: Uint8Array,
  remap: (index: number) => number,
  isFunction: (kind: number) => boolean,
): Uint8Array {
  const count = readUleb(content, 0);
  let pos = count.length;
  const chunks: Uint8Array[] = [content.subarray(0, pos)];
  for (let index = 0; index < count.value; index++) {
    const name = readWasmName(content, pos);
    const entryStart = pos;
    pos += name.length;
    const kind = content[pos++];
    const target = readUleb(content, pos);
    pos += target.length;
    if (isFunction(kind)) {
      chunks.push(content.subarray(entryStart, entryStart + name.length + 1));
      chunks.push(encodeUleb(remap(target.value)));
    } else {
      chunks.push(content.subarray(entryStart, pos));
    }
  }
  chunks.push(content.subarray(pos));
  return concat(chunks);
}

/** Rewrites function indices in element segments (vectors and ref.func exprs). */
function remapElementSection(content: Uint8Array, remap: (index: number) => number): Uint8Array {
  const chunks: Uint8Array[] = [];
  const count = readUleb(content, 0);
  let pos = count.length;
  chunks.push(content.subarray(0, pos));
  for (let segment = 0; segment < count.value; segment++) {
    const result = remapElementSegment(content, pos, remap);
    chunks.push(result.bytes);
    pos = result.end;
  }
  chunks.push(content.subarray(pos));
  return concat(chunks);
}

/** Rewrites one element segment; returns its new bytes and end offset. */
function remapElementSegment(
  content: Uint8Array,
  start: number,
  remap: (index: number) => number,
): { bytes: Uint8Array; end: number } {
  const chunks: Uint8Array[] = [];
  let pos = start;
  const flags = readUleb(content, pos);
  pos += flags.length;
  chunks.push(encodeUleb(flags.value));
  const mode = flags.value & 3;
  const usesExpressions = (flags.value & 4) !== 0;
  if (mode === 2) {
    const table = readUleb(content, pos);
    pos += table.length;
    chunks.push(encodeUleb(table.value));
  }
  if (mode === 0 || mode === 2) {
    // Active segment: offset expression.
    const expr = scanExpression(content, pos, remap);
    chunks.push(expr.bytes);
    pos = expr.end;
  }
  if (mode !== 0 || usesExpressions) {
    chunks.push(content.subarray(pos, pos + 1)); // elemkind or reftype
    pos += 1;
  }
  const vector = readUleb(content, pos);
  pos += vector.length;
  chunks.push(encodeUleb(vector.value));
  for (let index = 0; index < vector.value; index++) {
    const entry = remapElementEntry(content, pos, usesExpressions, remap);
    chunks.push(entry.bytes);
    pos = entry.end;
  }
  return { bytes: concat(chunks), end: pos };
}

/** One element entry: an init expression, or a plain function index. */
function remapElementEntry(
  content: Uint8Array,
  start: number,
  usesExpressions: boolean,
  remap: (index: number) => number,
): { bytes: Uint8Array; end: number } {
  if (usesExpressions) {
    const expr = scanExpression(content, start, remap);
    return { bytes: expr.bytes, end: expr.end };
  }
  const entry = readUleb(content, start);
  return { bytes: encodeUleb(remap(entry.value)), end: start + entry.length };
}

/** Scans one constant expression, remapping ref.func indices. */
function scanExpression(
  bytes: Uint8Array,
  start: number,
  remap: (index: number) => number,
): { bytes: Uint8Array; end: number } {
  const chunks: Uint8Array[] = [];
  let pos = start;
  for (;;) {
    const ref = functionIndexAt(bytes, pos);
    const next = skipInstruction(bytes, pos);
    if (ref) {
      chunks.push(bytes.subarray(pos, ref.position));
      chunks.push(encodeUleb(remap(ref.value)));
      chunks.push(bytes.subarray(ref.position + ref.length, next));
    } else {
      chunks.push(bytes.subarray(pos, next));
    }
    const opcode = bytes[pos];
    pos = next;
    if (opcode === 0x0b) break;
  }
  return { bytes: concat(chunks), end: pos };
}

/** Scans global initializer expressions for ref.func indices. */
function remapGlobalSection(content: Uint8Array, remap: (index: number) => number): Uint8Array {
  const count = readUleb(content, 0);
  let pos = count.length;
  const chunks: Uint8Array[] = [content.subarray(0, pos)];
  for (let index = 0; index < count.value; index++) {
    const typeStart = pos;
    pos += 1; // value type
    pos += 1; // mutability
    const expr = scanExpression(content, pos, remap);
    chunks.push(content.subarray(typeStart, pos), expr.bytes);
    pos = expr.end;
  }
  chunks.push(content.subarray(pos));
  return concat(chunks);
}

/** Rewrites function indices in the name section's function-related subsections. */
function remapNameSection(content: Uint8Array, remap: (index: number) => number): Uint8Array {
  const chunks: Uint8Array[] = [];
  let pos = 0;
  while (pos < content.length) {
    const id = content[pos++];
    const size = readUleb(content, pos);
    pos += size.length;
    const end = pos + size.value;
    const payload = content.subarray(pos, end);
    chunks.push(Uint8Array.of(id), encodeUleb(size.value), remapNameSubsection(id, payload, remap));
    pos = end;
  }
  return concat(chunks);
}

/** Remaps one name subsection's function indices. */
function remapNameSubsection(
  id: number,
  payload: Uint8Array,
  remap: (index: number) => number,
): Uint8Array {
  if (id === 1) return remapFunctionNames(payload, remap);
  if (id === 2 || id === 3) return remapLocalNames(payload, remap);
  return payload;
}

/** Subsection 1: (function index, name) entries. */
function remapFunctionNames(payload: Uint8Array, remap: (index: number) => number): Uint8Array {
  const count = readUleb(payload, 0);
  let inner = count.length;
  const parts: Uint8Array[] = [encodeUleb(count.value)];
  for (let index = 0; index < count.value; index++) {
    const target = readUleb(payload, inner);
    inner += target.length;
    const nameStart = inner;
    const size = readUleb(payload, inner);
    inner += size.length + size.value;
    // The name bytes are copied verbatim: only the function index changes.
    parts.push(encodeUleb(remap(target.value)), payload.subarray(nameStart, inner));
  }
  parts.push(payload.subarray(inner));
  return concat(parts);
}

/** Subsections 2 and 3: (function index, names) entries for locals and labels. */
function remapLocalNames(payload: Uint8Array, remap: (index: number) => number): Uint8Array {
  const count = readUleb(payload, 0);
  let inner = count.length;
  const parts: Uint8Array[] = [encodeUleb(count.value)];
  for (let index = 0; index < count.value; index++) {
    const target = readUleb(payload, inner);
    inner += target.length;
    const names = readUleb(payload, inner);
    inner += names.length;
    parts.push(encodeUleb(remap(target.value)));
    const entries: Uint8Array[] = [];
    for (let name = 0; name < names.value; name++) {
      const local = readUleb(payload, inner);
      inner += local.length;
      const nameStart = inner;
      const size = readUleb(payload, inner);
      inner += size.length + size.value;
      entries.push(encodeUleb(local.value), payload.subarray(nameStart, inner));
    }
    parts.push(encodeUleb(names.value), ...entries);
  }
  parts.push(payload.subarray(inner));
  return concat(parts);
}

/** Rebuilds the code section, inserting probes and remapping function indices. */
function rebuildCode(
  content: Uint8Array,
  probesByAddress: Map<number, InstrumentedProbe>,
  hookIndex: number,
  addressMap: AddressMap,
  remap: (index: number) => number,
): Uint8Array {
  const context: BodyContext = {
    content,
    probesByAddress,
    hookIndex,
    addressMap,
    remaining: new Set(probesByAddress.keys()),
    remap,
  };
  const count = readUleb(content, 0);
  let pos = count.length;
  const bodies: Uint8Array[] = [encodeUleb(count.value)];
  for (let body = 0; body < count.value; body++) {
    const size = readUleb(content, pos);
    const bodyStart = pos + size.length;
    const bodyEnd = bodyStart + size.value;
    const rebuilt = rebuildBody(context, bodyStart, bodyEnd);
    bodies.push(encodeUleb(rebuilt.length), rebuilt);
    pos = bodyEnd;
  }
  if (context.remaining.size) {
    throw new Error(
      `Probe addresses outside every function body: ${[...context.remaining].map((address) => `0x${address.toString(16)}`).join(', ')}`,
    );
  }
  return concat(bodies);
}

/** Shared state of the code-section rewrite. */
interface BodyContext {
  content: Uint8Array;
  probesByAddress: Map<number, InstrumentedProbe>;
  hookIndex: number;
  addressMap: AddressMap;
  remaining: Set<number>;
  remap: (index: number) => number;
}

/** One replacement in a function body. */
interface BodyEdit {
  position: number;
  oldLength: number;
  bytes: Uint8Array;
}

/** The planned rewrite of one function body. */
interface BodyPlan {
  edits: BodyEdit[];
  /** Same-length index re-encodings, spliced into the copied spans. */
  patchPositions: number[];
  patchLengths: number[];
  patchValues: number[];
  size: number;
}

/** Rebuilds one function body: plan the edits, then write them in one pass. */
function rebuildBody(context: BodyContext, start: number, end: number): Uint8Array {
  return writeBody(context.content, start, end, planBody(context, start, end));
}

/**
 * Scans one body and plans its rewrites: a probe at every statement address,
 * and a remap of every call/ref.func index (the hook import shifts all
 * defined functions by one). Same-length index re-encodings are kept apart
 * from the edits because they do not move anything after them.
 */
function planBody(context: BodyContext, start: number, end: number): BodyPlan {
  const { content, probesByAddress, hookIndex, addressMap, remaining, remap } = context;
  // Local declarations stay byte-for-byte; instructions start after them.
  const locals = readUleb(content, start);
  let declarationsEnd = start + locals.length;
  for (let group = 0; group < locals.value; group++) {
    const groupCount = readUleb(content, declarationsEnd);
    declarationsEnd += groupCount.length + 1;
  }

  // A probe on the function's first line can land inside the locals
  // declaration, which must stay first in the body: place it after it.
  const prologueProbes: InstrumentedProbe[] = [];
  for (const [address, probe] of probesByAddress) {
    if (address >= start && address < declarationsEnd) prologueProbes.push(probe);
  }
  prologueProbes.sort((left, right) => left.address - right.address);

  const plan: BodyPlan = {
    edits: [],
    patchPositions: [],
    patchLengths: [],
    patchValues: [],
    size: end - start,
  };
  for (const probe of prologueProbes) {
    const patch = probeBytes(probe, hookIndex);
    plan.edits.push({ position: declarationsEnd, oldLength: 0, bytes: patch });
    addressMap.add({ original: declarationsEnd, oldLength: 0, newLength: patch.length });
    plan.size += patch.length;
    remaining.delete(probe.address);
  }
  for (let scan = declarationsEnd; scan < end; ) {
    const probe = probesByAddress.get(scan);
    if (probe) {
      const patch = probeBytes(probe, hookIndex);
      plan.edits.push({ position: scan, oldLength: 0, bytes: patch });
      addressMap.add({ original: scan, oldLength: 0, newLength: patch.length });
      plan.size += patch.length;
      remaining.delete(scan);
    }
    const ref = functionIndexAt(content, scan);
    if (ref) {
      const target = remap(ref.value);
      if (ulebLength(target) === ref.length) {
        plan.patchPositions.push(ref.position);
        plan.patchLengths.push(ref.length);
        plan.patchValues.push(target);
      } else {
        const encoded = encodeUleb(target);
        plan.edits.push({ position: ref.position, oldLength: ref.length, bytes: encoded });
        addressMap.add({ original: ref.position, oldLength: ref.length, newLength: encoded.length });
        plan.size += encoded.length - ref.length;
      }
    }
    scan = skipInstruction(content, scan);
  }
  return plan;
}

/** Writes a planned body into one exact-size buffer. */
function writeBody(content: Uint8Array, start: number, end: number, plan: BodyPlan): Uint8Array {
  const out = new Uint8Array(plan.size);
  let read = start;
  let write = 0;
  let patch = 0;
  /** Copies [from, to), splicing in the same-length patches inside it. */
  const copySpan = (from: number, to: number): void => {
    while (patch < plan.patchPositions.length && plan.patchPositions[patch] < to) {
      const position = plan.patchPositions[patch];
      if (position >= from) {
        out.set(content.subarray(from, position), write);
        write += position - from;
        from = position;
        write += writeUleb(out, write, plan.patchValues[patch]);
        from += plan.patchLengths[patch];
      }
      patch += 1;
    }
    out.set(content.subarray(from, to), write);
    write += to - from;
  };
  for (const edit of plan.edits) {
    if (edit.position > read) {
      copySpan(read, edit.position);
      read = edit.position;
    }
    out.set(edit.bytes, write);
    write += edit.bytes.length;
    read += edit.oldLength;
  }
  copySpan(read, end);
  if (write !== plan.size) throw new Error(`Malformed wasm function body at ${start.toString(16)}`);
  return out;
}
