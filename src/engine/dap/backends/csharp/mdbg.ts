/**
 * Mono soft-debugger (MDBG) client for the wasm host.
 *
 * The .NET wasm runtime ships the Mono debugger agent and its wasm bridge
 * (`mono_wasm_send_dbg_command`), so a debugger is just a synchronous command
 * loop: encode an MDBG command, hand it to the bridge, decode the reply. There
 * is no socket and no CDP proxy; the agent's events arrive through the pause
 * callback (`onEvent`) while the runtime is inside the debuggee's call stack.
 *
 * Wire format: every value is big-endian. Strings are an int32 byte length
 * followed by UTF-8 bytes. The wasm bridge returns reply payloads without the
 * MDBG header, while event packets still carry it (see `parseEventPacket`).
 */

/** The runtime functions this client drives (from `INTERNAL` on getDotnetRuntime). */
export interface MdbgRuntimeApi {
  mono_wasm_send_dbg_command(
    id: number,
    set: number,
    command: number,
    data: string,
    size: number,
  ): { id: number; value: string } | undefined;
  mono_wasm_debugger_attached?(): void;
}

/** MDBG command sets. */
const CommandSet = {
  VM: 1,
  Object: 9,
  String: 10,
  Thread: 11,
  Array: 13,
  Event: 15,
  EventRequest: 15,
  Frame: 16,
  AppDomain: 20,
  Assembly: 21,
  Method: 22,
  Type: 23,
} as const;

/** MDBG commands we issue, by set. */
const Command = {
  VM_VERSION: 1,
  VM_ALL_THREADS: 2,
  VM_INVOKE_METHOD: 7,
  VM_SET_PROTOCOL_VERSION: 8,
  VM_GET_TYPES_FOR_SOURCE_FILE: 11,
  VM_GET_TYPES: 12,
  EVENT_REQUEST_SET: 1,
  EVENT_REQUEST_CLEAR: 2,
  THREAD_GET_FRAME_INFO: 1,
  FRAME_GET_VALUES: 1,
  FRAME_GET_THIS: 2,
  METHOD_GET_NAME: 1,
  METHOD_GET_DECLARING_TYPE: 2,
  METHOD_GET_DEBUG_INFO: 3,
  METHOD_GET_PARAM_INFO: 4,
  METHOD_GET_LOCALS_INFO: 5,
  TYPE_GET_INFO: 1,
  TYPE_GET_METHODS: 2,
  TYPE_GET_METHODS_BY_NAME_FLAGS: 15,
  OBJECT_REF_GET_VALUES: 2,
  STRING_GET_VALUE: 1,
  APP_DOMAIN_GET_ROOT_DOMAIN: 1,
  APP_DOMAIN_CREATE_STRING: 5,
} as const;

/** `EventKind` from the MDBG protocol. */
export const EventKind = {
  VmStart: 0,
  VmDeath: 1,
  ThreadStart: 2,
  ThreadDeath: 3,
  AppDomainCreate: 4,
  AppDomainUnload: 5,
  MethodEntry: 6,
  MethodExit: 7,
  AssemblyLoad: 8,
  AssemblyUnload: 9,
  Breakpoint: 10,
  Step: 11,
  TypeLoad: 12,
  Exception: 13,
  KeepAlive: 14,
  UserBreak: 15,
  UserLog: 16,
  Crash: 17,
  EnC: 18,
  MethodUpdate: 19,
} as const;

/** `ModifierKind` from the MDBG protocol. */
const ModifierKind = {
  Count: 1,
  ThreadOnly: 3,
  LocationOnly: 7,
  ExceptionOnly: 8,
  Step: 10,
  AssemblyOnly: 11,
  SourceFileOnly: 12,
  TypeNameOnly: 13,
} as const;

/** `StepDepth`: what a step request steps into. */
export const StepDepth = { Into: 0, Over: 1, Out: 2 } as const;
/** `StepSize`: line granularity keeps one stop per source line. */
const StepSize = { Minimal: 0, LineColumn: 1 } as const;
/** Step filters: skip static constructors (the proxy does the same). */
const StepFilter = { None: 0, StaticCtor: 1 } as const;

/**
 * `ElementType` values the runtime uses for debugger values. The primitive
 * entries are the ECMA-335 element types; `Null`, `ParentVType` and the
 * `Class`/`Array` object markers come from the debugger's value encoding.
 */
export const ElementType = {
  Void: 0x01,
  Boolean: 0x02,
  Char: 0x03,
  I1: 0x04,
  U1: 0x05,
  I2: 0x06,
  U2: 0x07,
  I4: 0x08,
  U4: 0x09,
  I8: 0x0a,
  U8: 0x0b,
  R4: 0x0c,
  R8: 0x0d,
  String: 0x0e,
  Ptr: 0x0f,
  ByRef: 0x10,
  ValueType: 0x11,
  Class: 0x12,
  Var: 0x13,
  Array: 0x14,
  GenericInst: 0x15,
  TypedByRef: 0x16,
  I: 0x18,
  U: 0x19,
  Object: 0x1c,
  SzArray: 0x1d,
  MVar: 0x1e,
  Null: 0xf0,
  ParentVType: 0xf2,
} as const;

const EMPTY = new Uint8Array(0);
const decoder = new TextDecoder();
const encoder = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/** Big-endian reader over one reply payload. */
class Reader {
  private readonly view: DataView;
  private offset = 0;

  constructor(private readonly bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  get remaining(): number {
    return this.bytes.length - this.offset;
  }

  byte(): number {
    return this.view.getUint8(this.offset++);
  }

  int(): number {
    const value = this.view.getInt32(this.offset);
    this.offset += 4;
    return value;
  }

  long(): bigint {
    const value = this.view.getBigInt64(this.offset);
    this.offset += 8;
    return value;
  }

  string(): string {
    const length = this.int();
    const text = decoder.decode(this.bytes.subarray(this.offset, this.offset + length));
    this.offset += length;
    return text;
  }

  raw(length: number): Uint8Array {
    const slice = this.bytes.subarray(this.offset, this.offset + length);
    this.offset += length;
    return slice;
  }
}

/** Big-endian writer for one command payload. */
class Writer {
  private bytes: number[] = [];

  byte(value: number): this {
    this.bytes.push(value & 0xff);
    return this;
  }

  int(value: number): this {
    const unsigned = value >>> 0;
    this.bytes.push((unsigned >>> 24) & 0xff, (unsigned >>> 16) & 0xff, (unsigned >>> 8) & 0xff, unsigned & 0xff);
    return this;
  }

  long(value: bigint): this {
    const high = Number((value >> 32n) & 0xffffffffn);
    const low = Number(value & 0xffffffffn);
    return this.int(high).int(low);
  }

  string(value: string): this {
    const encoded = encoder.encode(value);
    this.int(encoded.length);
    this.raw(encoded);
    return this;
  }

  raw(value: Uint8Array): this {
    for (const byte of value) this.bytes.push(byte);
    return this;
  }

  build(): Uint8Array {
    return Uint8Array.from(this.bytes);
  }
}

/** One stack frame from `THREAD_GET_FRAME_INFO`. */
interface MdbgFrame {
  frameId: number;
  methodId: number;
  ilOffset: number;
  flags: number;
}

/** One sequence point from `METHOD_GET_DEBUG_INFO`. */
interface MdbgSequencePoint {
  ilOffset: number;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  /** Index into the method's source file list. */
  fileIndex: number;
}

export interface MdbgMethodDebugInfo {
  codeSize: number;
  sourceFiles: string[];
  sequencePoints: MdbgSequencePoint[];
}

interface MdbgLocal {
  name: string;
  typeId: number;
  /** IL local slot the debugger expects in `FRAME_GET_VALUES`. */
  index: number;
  startOffset: number;
  endOffset: number;
}

interface MdbgLocalsInfo {
  locals: MdbgLocal[];
}

interface MdbgTypeInfo {
  namespace: string;
  name: string;
  fullName: string;
}

/** A decoded debugger value, as `FRAME_GET_VALUES` and invokes return them. */
export interface MdbgValue {
  elementType: number;
  /** Primitive payload (int for <= 4-byte types, bigint for 8-byte ones). */
  primitive?: number | bigint;
  /** Object id for reference types, usable with the Object/String commands. */
  objectId?: number;
  /** Type id the runtime attached to the value (null values and value types). */
  typeId?: number;
  /** Fields of a value type, in declaration order. */
  fields?: MdbgValue[];
  /** True when the value type was boxed. */
  boxed?: boolean;
  /** Enum flag of a value type. */
  isEnum?: boolean;
}

/** Element types whose payload is one big-endian int32. */
const INT_VALUES = new Set<number>([
  ElementType.Boolean,
  ElementType.Char,
  ElementType.I1,
  ElementType.U1,
  ElementType.I2,
  ElementType.U2,
  ElementType.I4,
  ElementType.U4,
  ElementType.R4,
]);

/** Element types whose payload is one big-endian int64. */
const LONG_VALUES = new Set<number>([ElementType.I8, ElementType.U8, ElementType.R8]);

/** Element types encoded as an object id. */
const OBJECT_VALUES = new Set<number>([
  ElementType.String,
  ElementType.Class,
  ElementType.Object,
  ElementType.Array,
  ElementType.SzArray,
]);

/** Decodes the runtime's value encoding (see `buffer_add_value_full`). */
function readValue(reader: Reader): MdbgValue {
  const elementType = reader.byte();
  if (INT_VALUES.has(elementType)) return { elementType, primitive: reader.int() };
  if (LONG_VALUES.has(elementType)) return { elementType, primitive: reader.long() };
  if (OBJECT_VALUES.has(elementType)) return { elementType, objectId: reader.int() };
  if (elementType === ElementType.ValueType) return readValueType(reader);
  if (elementType === ElementType.Null) {
    // The runtime adds the static type of the null value (protocol >= 2.59).
    reader.byte();
    return { elementType, typeId: reader.int(), primitive: 0 };
  }
  if (elementType === ElementType.Ptr) {
    return { elementType, primitive: reader.long(), typeId: reader.int() };
  }
  if (elementType === ElementType.ParentVType) return { elementType, primitive: reader.int() };
  throw new Error(`Unsupported debugger value element type 0x${elementType.toString(16)}`);
}

/** A value type: enum/boxed flags, its type and one value per instance field. */
function readValueType(reader: Reader): MdbgValue {
  const elementType = ElementType.ValueType;
  const isEnum = reader.byte() !== 0;
  const boxed = reader.byte() !== 0;
  const typeId = reader.int();
  reader.int(); // inline array length (-1 when not an inline array)
  const fieldCount = reader.int();
  const fields: MdbgValue[] = [];
  for (let index = 0; index < fieldCount; index += 1) fields.push(readValue(reader));
  return { elementType, typeId, fields, boxed, isEnum };
}

/** A decoded value plus the raw bytes, so it can be sent back as an invoke argument. */
export interface MdbgRawValue {
  value: MdbgValue;
  bytes: Uint8Array;
}

/** One event inside a composite MDBG event packet. */
export interface MdbgEvent {
  kind: number;
  requestId: number;
  threadId: number;
  methodId?: number;
  ilOffset?: number;
}

interface MdbgEventPacket {
  suspendPolicy: number;
  events: MdbgEvent[];
}

/**
 * Parses a composite event packet. The wasm bridge hands the pause callback
 * the complete MDBG packet (header included), unlike command replies.
 */
export function parseEventPacket(bytes: Uint8Array): MdbgEventPacket {
  const reader = new Reader(bytes);
  reader.int(); // packet length
  reader.int(); // packet id
  reader.byte(); // flags
  reader.byte(); // command set
  reader.byte(); // command
  const suspendPolicy = reader.byte();
  const count = reader.int();
  const events: MdbgEvent[] = [];
  for (let index = 0; index < count; index += 1) {
    const kind = reader.byte();
    const requestId = reader.int();
    const threadId = reader.int();
    const event: MdbgEvent = { kind, requestId, threadId };
    if (kind === EventKind.Breakpoint || kind === EventKind.Step) {
      event.methodId = reader.int();
      event.ilOffset = Number(reader.long());
    }
    events.push(event);
  }
  return { suspendPolicy, events };
}

/** The MDBG command loop over one running runtime. */
export class Mdbg {
  private nextId = 1;

  constructor(private readonly api: MdbgRuntimeApi) {}

  /** Sends one command and returns the reply payload (without the MDBG header). */
  command(set: number, command: number, payload: Uint8Array = EMPTY): Uint8Array {
    const id = this.nextId++ & 0x7fffffff;
    const reply = this.api.mono_wasm_send_dbg_command(
      id,
      set,
      command,
      payload.length ? toBase64(payload) : '',
      payload.length,
    );
    if (!reply || !reply.value) return EMPTY;
    return fromBase64(reply.value);
  }

  /* ------------------------------- VM commands ----------------------------- */

  version(): { description: string; major: number; minor: number } {
    const reader = new Reader(this.command(CommandSet.VM, Command.VM_VERSION));
    const description = reader.string();
    const major = reader.int();
    const minor = reader.int();
    return { description, major, minor };
  }

  /** Negotiates the protocol version; must run once before version-gated replies. */
  setProtocolVersion(major: number, minor: number): void {
    this.command(CommandSet.VM, Command.VM_SET_PROTOCOL_VERSION, new Writer().int(major).int(minor).build());
  }

  allThreads(): number[] {
    const reader = new Reader(this.command(CommandSet.VM, Command.VM_ALL_THREADS));
    const count = reader.int();
    const threads: number[] = [];
    for (let index = 0; index < count; index += 1) threads.push(reader.int());
    return threads;
  }

  /** `VM_GET_TYPES`: resolves a (possibly namespaced) type name in loaded assemblies. */
  getTypes(name: string, ignoreCase = false): number[] {
    const reader = new Reader(
      this.command(CommandSet.VM, Command.VM_GET_TYPES, new Writer().string(name).byte(ignoreCase ? 1 : 0).build()),
    );
    const count = reader.int();
    const types: number[] = [];
    for (let index = 0; index < count; index += 1) types.push(reader.int());
    return types;
  }

  /* --------------------------- event requests ----------------------------- */

  /** `EVENT_REQUEST_SET` with a LocationOnly modifier; returns the request id. */
  setBreakpoint(methodId: number, ilOffset: number): number {
    const payload = new Writer()
      .byte(EventKind.Breakpoint)
      .byte(0) // SuspendPolicy.None: the pause callback blocks instead
      .byte(1) // one modifier
      .byte(ModifierKind.LocationOnly)
      .int(methodId)
      .long(BigInt(ilOffset))
      .build();
    return new Reader(this.command(CommandSet.EventRequest, Command.EVENT_REQUEST_SET, payload)).int();
  }

  /** `EVENT_REQUEST_SET` for a one-shot step; returns the request id. */
  setStep(threadId: number, depth: number): number {
    const payload = new Writer()
      .byte(EventKind.Step)
      .byte(0)
      .byte(1)
      .byte(ModifierKind.Step)
      .int(threadId)
      .int(StepSize.LineColumn)
      .int(depth)
      .int(StepFilter.StaticCtor)
      .build();
    return new Reader(this.command(CommandSet.EventRequest, Command.EVENT_REQUEST_SET, payload)).int();
  }

  /** `EVENT_REQUEST_SET` for user breaks (`Debugger.Break`); returns the request id. */
  setUserBreak(): number {
    const payload = new Writer()
      .byte(EventKind.UserBreak)
      .byte(0)
      .byte(0) // no modifiers
      .build();
    return new Reader(this.command(CommandSet.EventRequest, Command.EVENT_REQUEST_SET, payload)).int();
  }

  clearEventRequest(kind: number, requestId: number): void {
    this.command(
      CommandSet.EventRequest,
      Command.EVENT_REQUEST_CLEAR,
      new Writer().byte(kind).int(requestId).build(),
    );
  }

  /* ------------------------------ inspection ------------------------------- */

  frames(threadId: number, startFrame = 0, length = -1): MdbgFrame[] {
    const reader = new Reader(
      this.command(
        CommandSet.Thread,
        Command.THREAD_GET_FRAME_INFO,
        new Writer().int(threadId).int(startFrame).int(length).build(),
      ),
    );
    const count = reader.int();
    const frames: MdbgFrame[] = [];
    for (let index = 0; index < count; index += 1) {
      frames.push({
        frameId: reader.int(),
        methodId: reader.int(),
        ilOffset: reader.int(),
        flags: reader.byte(),
      });
    }
    return frames;
  }

  methodName(methodId: number): string {
    return new Reader(this.command(CommandSet.Method, Command.METHOD_GET_NAME, new Writer().int(methodId).build())).string();
  }

  methodDebugInfo(methodId: number): MdbgMethodDebugInfo {
    const reader = new Reader(
      this.command(CommandSet.Method, Command.METHOD_GET_DEBUG_INFO, new Writer().int(methodId).build()),
    );
    const codeSize = reader.int();
    const fileCount = reader.int();
    const sourceFiles: string[] = [];
    for (let index = 0; index < fileCount; index += 1) {
      sourceFiles.push(reader.string());
      reader.raw(16); // document hash
    }
    const pointCount = reader.int();
    const sequencePoints: MdbgSequencePoint[] = [];
    for (let index = 0; index < pointCount; index += 1) {
      sequencePoints.push({
        ilOffset: reader.int(),
        line: reader.int(),
        fileIndex: reader.int(),
        column: reader.int(),
        endLine: reader.int(),
        endColumn: reader.int(),
      });
    }
    return { codeSize, sourceFiles, sequencePoints };
  }

  localsInfo(methodId: number): MdbgLocalsInfo {
    const reader = new Reader(
      this.command(CommandSet.Method, Command.METHOD_GET_LOCALS_INFO, new Writer().int(methodId).build()),
    );
    const blockCount = reader.int();
    for (let index = 0; index < blockCount; index += 1) {
      reader.int(); // block start delta
      reader.int(); // block length
    }
    const count = reader.int();
    const typeIds: number[] = [];
    for (let index = 0; index < count; index += 1) typeIds.push(reader.int());
    const names: string[] = [];
    for (let index = 0; index < count; index += 1) names.push(reader.string());
    const starts: number[] = [];
    const ends: number[] = [];
    for (let index = 0; index < count; index += 1) {
      starts.push(reader.int());
      ends.push(reader.int());
    }
    const slots: number[] = [];
    for (let index = 0; index < count; index += 1) slots.push(reader.int());
    const locals = names.map((name, index) => ({
      name,
      typeId: typeIds[index],
      index: slots[index] ?? index,
      startOffset: starts[index],
      endOffset: ends[index],
    }));
    return { locals };
  }

  /** Parameters of a method: types and names (the return type comes first). */
  paramInfo(methodId: number): { returnTypeId: number; typeIds: number[]; names: string[] } {
    const reader = new Reader(
      this.command(CommandSet.Method, Command.METHOD_GET_PARAM_INFO, new Writer().int(methodId).build()),
    );
    reader.int(); // call convention
    const count = reader.int();
    reader.int(); // generic parameter count
    const returnTypeId = reader.int();
    const typeIds: number[] = [];
    for (let index = 0; index < count; index += 1) typeIds.push(reader.int());
    const names: string[] = [];
    for (let index = 0; index < count; index += 1) names.push(reader.string());
    return { returnTypeId, typeIds, names };
  }

  /** Creates a managed string and returns its object id (for invoke arguments). */
  createString(value: string): number {
    const root = new Reader(this.command(CommandSet.AppDomain, Command.APP_DOMAIN_GET_ROOT_DOMAIN)).int();
    return new Reader(
      this.command(
        CommandSet.AppDomain,
        Command.APP_DOMAIN_CREATE_STRING,
        new Writer().int(root).string(value).build(),
      ),
    ).int();
  }

  /** The MDBG value encoding of a string argument. */
  stringValueBytes(objectId: number): Uint8Array {
    return new Writer().byte(ElementType.String).int(objectId).build();
  }

  typeMethods(typeId: number): number[] {
    const reader = new Reader(this.command(CommandSet.Type, Command.TYPE_GET_METHODS, new Writer().int(typeId).build()));
    const count = reader.int();
    const methods: number[] = [];
    for (let index = 0; index < count; index += 1) {
      methods.push(reader.int());
      reader.int(); // metadata token (protocol >= 2.59)
    }
    return methods;
  }

  typeMethodsByName(typeId: number, name: string, flags: number, ignoreCase = true): number[] {
    const reader = new Reader(
      this.command(
        CommandSet.Type,
        Command.TYPE_GET_METHODS_BY_NAME_FLAGS,
        new Writer().int(typeId).string(name).int(flags).int(ignoreCase ? 1 : 0).build(),
      ),
    );
    const count = reader.int();
    const methods: number[] = [];
    for (let index = 0; index < count; index += 1) methods.push(reader.int());
    return methods;
  }

  typeInfo(typeId: number): MdbgTypeInfo {
    // The int argument selects a MonoTypeNameFormat; 2 is FullName, the C#-ish
    // form (`System.Collections.Generic.List<System.Int32>`).
    const reader = new Reader(
      this.command(CommandSet.Type, Command.TYPE_GET_INFO, new Writer().int(typeId).int(2).build()),
    );
    const namespace = reader.string();
    const name = reader.string();
    const fullName = reader.string();
    return { namespace, name, fullName };
  }

  /** Raw local values; the reply carries one value encoding per requested slot. */
  frameValues(threadId: number, frameId: number, slots: number[]): MdbgRawValue[] {
    const writer = new Writer().int(threadId).int(frameId).int(slots.length);
    for (const slot of slots) writer.int(slot);
    const reply = this.command(CommandSet.Frame, Command.FRAME_GET_VALUES, writer.build());
    const reader = new Reader(reply);
    const values: MdbgRawValue[] = [];
    for (let index = 0; index < slots.length; index += 1) {
      const start = reply.length - reader.remaining;
      const value = readValue(reader);
      values.push({ value, bytes: reply.subarray(start, reply.length - reader.remaining) });
    }
    return values;
  }

  /** Reads a managed string by object id. */
  stringValue(objectId: number): string {
    const reader = new Reader(
      this.command(CommandSet.String, Command.STRING_GET_VALUE, new Writer().int(objectId).build()),
    );
    // Protocol >= 2.41 prefixes a flag telling whether the payload is UTF-16.
    const utf16 = reader.byte() !== 0;
    const length = reader.int();
    if (!utf16) return decoder.decode(reader.raw(length));
    const bytes = reader.raw(length);
    let text = '';
    for (let index = 0; index + 1 < bytes.length; index += 2) {
      text += String.fromCharCode(bytes[index] | (bytes[index + 1] << 8));
    }
    return text;
  }

  /**
   * `VM_INVOKE_METHOD` on a static method. Arguments are the raw value
   * encodings the runtime itself produced (e.g. from `frameValues`). Returns
   * the runtime value, or the thrown exception object id.
   */
  invokeStatic(
    methodId: number,
    args: Uint8Array[],
  ): { value?: MdbgValue; exception?: MdbgValue; raw: Uint8Array } {
    const writer = new Writer().int(methodId).int(args.length);
    for (const arg of args) writer.raw(arg);
    const raw = this.command(CommandSet.VM, Command.VM_INVOKE_METHOD, writer.build());
    const reader = new Reader(raw);
    const count = reader.byte();
    const value = readValue(reader);
    if (count === 0) return { exception: value, raw };
    return { value, raw };
  }
}
