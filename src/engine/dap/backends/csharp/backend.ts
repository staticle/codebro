/**
 * C# debug backend hosted in a debug worker next to the .NET wasm runtime.
 *
 * The runtime already carries the Mono debugger agent; `runtime.ts` boots it
 * with the agent enabled and `mdbg.ts` speaks its protocol. This backend maps
 * DAP onto it:
 *
 * - `launch` boots the runtime, attaches the agent and runs the compile wrapper
 *   (`wrapper.ts`), which compiles the document with a portable PDB, loads it
 *   with symbols and lists its types. No user code runs.
 * - `setBreakpoints` resolves each source line to a sequence point through
 *   `VM_GET_TYPES`/`TYPE_GET_METHODS`/`METHOD_GET_DEBUG_INFO` and installs an
 *   MDBG breakpoint request.
 * - `start` runs the second wrapper, which invokes the document's entry point.
 *   Every breakpoint/step event enters `host.stopped`, which blocks inside the
 *   runtime and serves DAP inspection requests from the mailbox.
 * - `evaluate` compiles the expression against the stopped frame's live values
 *   (`__CodebroDebugState.CompileEval`) and invokes it through MDBG.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
import type { CSharpRunResult } from '../../../fast/csharp-harness';
import { invokeCSharp } from '../../../fast/csharp-runtime';
import type {
  DapBreakpoint,
  DapCapabilities,
  DapEvaluateBody,
  DapScope,
  DapStackFrame,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, DebugBackend, LaunchArguments, ResumeCommand } from '../../worker/backend';
import {
  ElementType,
  EventKind,
  Mdbg,
  parseEventPacket,
  StepDepth,
  type MdbgEvent,
  type MdbgMethodDebugInfo,
  type MdbgRawValue,
  type MdbgValue,
} from './mdbg';
import { loadDebugRuntime, type DebugRuntime } from './runtime';
import { compileWrapperSource, runWrapperSource, warmupWrapperSource } from './wrapper';

export const languages: LanguageId[] = ['csharp'];

const TYPE_MARKER = '__CODEBRO_TYPE__';
const ERROR_MARKER = '__CODEBRO_ERROR__';
/** MethodAttributes.Public | Private | Static | Instance | ...: any method. */
const ANY_METHOD_FLAGS = 0x3c;

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1) || path;
}

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function parseRunResult(raw: string): CSharpRunResult {
  try {
    return JSON.parse(raw) as CSharpRunResult;
  } catch {
    return { success: false, errors: [{ message: raw }] };
  }
}

/** One MDBG frame the DAP side can address. */
interface FrameRecord {
  dapId: number;
  threadId: number;
  mdbgFrameId: number;
  methodId: number;
  ilOffset: number;
}

/** One executable location of the document assembly. */
interface SequencePoint {
  methodId: number;
  ilOffset: number;
  line: number;
}

/** A parameter or local of the stopped frame, with its live value. */
interface VariableEntry {
  name: string;
  typeId: number;
  raw: MdbgRawValue;
}

interface MethodRecord {
  name: string;
  debugInfo: MdbgMethodDebugInfo | null;
}

class CSharpDebugBackend implements DebugBackend {
  readonly languages = languages;

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsSetVariable: false,
  };

  private host: BackendHost | null = null;
  private runtime: DebugRuntime | null = null;
  private mdbg: Mdbg | null = null;

  private file = '';
  private source = '';
  private stopOnEntry = false;
  private disconnected = false;

  /** Types of the loaded document assembly, used to resolve breakpoints. */
  private typeNames: string[] = [];
  /** Breakpoints the page asked for, re-applied when the agent state changes. */
  private requested: Breakpoint[] = [];
  /** MDBG breakpoint request ids currently installed. */
  private breakpointRequests: number[] = [];

  private threadId = 1;
  /** The one-shot step request currently armed, if any. */
  private stepRequestId: number | null = null;
  /** True only while the mailbox is being served inside `host.stopped`. */
  private stopped = false;
  private frames: FrameRecord[] = [];
  private nextFrameId = 1;

  private readonly methods = new Map<number, MethodRecord>();
  private readonly typeNamesById = new Map<number, string | null>();
  private readonly typeIdsByName = new Map<string, number[]>();

  /* ------------------------------- lifecycle ------------------------------ */

  /**
   * Boots the runtime and warms the compiler while the dock is open. The first
   * compile in a fresh runtime pays for Roslyn's lazy initialization, which is
   * most of a cold connect; the warmup program mirrors the compile wrapper but
   * uses its own type names and never loads what it compiles, so the session's
   * type lookups stay unambiguous.
   */
  async prewarm(): Promise<void> {
    if (this.runtime) return;
    await this.attachRuntime();
    await this.runCode(warmupWrapperSource());
  }

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    this.source = args.code;
    this.stopOnEntry = args.stopOnEntry === true;
    this.disconnected = false;
    await this.attachRuntime();
    this.typeNames = await this.compileDocument();
  }

  /** Boots the debug-enabled runtime and attaches the Mono agent. */
  private async attachRuntime(): Promise<void> {
    this.runtime = await loadDebugRuntime((packet) => this.handleMonoEvent(packet));
    this.mdbg = this.runtime.mdbg;
    const threads = this.mdbg.allThreads();
    if (threads.length > 0) this.threadId = threads[0];
    if (this.stopOnEntry) this.mdbg.setUserBreak();
  }

  /**
   * Compiles and loads the document with its PDB, returning the loaded type
   * names. It runs in `launch` (before `setBreakpoints` arrives) so breakpoints
   * resolve immediately instead of staying pending until the program runs; no
   * user code executes.
   */
  private async compileDocument(): Promise<string[]> {
    const result = await this.runCode(
      compileWrapperSource({ code: this.source, file: this.file }),
    );
    const types: string[] = [];
    const errors: string[] = [];
    for (const line of (result.output ?? '').split('\n')) {
      if (line.startsWith(TYPE_MARKER)) types.push(line.slice(TYPE_MARKER.length).trim());
      else if (line.startsWith(ERROR_MARKER)) errors.push(line.slice(ERROR_MARKER.length));
    }
    for (const error of result.errors ?? []) errors.push(error.message);
    if (errors.length > 0) throw new Error(errors.join('\n'));
    if (types.length === 0) {
      throw new Error(
        `The C# document did not load any types for debugging. Runtime output: ${JSON.stringify(result.output ?? '')}`,
      );
    }
    return types;
  }

  async start(): Promise<void> {
    if (!this.mdbg) throw new Error('The C# debugger is not attached.');
    const result = await this.runCode(runWrapperSource({ stopOnEntry: this.stopOnEntry }));
    this.emitRunResult(result);
  }

  async disconnect(): Promise<void> {
    this.disconnected = true;
    this.frames = [];
    this.requested = [];
    this.clearStep();
    for (const requestId of this.breakpointRequests) {
      try {
        this.mdbg?.clearEventRequest(EventKind.Breakpoint, requestId);
      } catch {
        // The runtime is already gone.
      }
    }
    this.breakpointRequests = [];
    this.host = null;
    this.stopped = false;
  }

  /* ------------------------------- breakpoints ---------------------------- */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    if (file && this.file && file !== this.file) {
      return breakpoints.map((breakpoint) => ({
        verified: false,
        line: breakpoint.line,
        source: { path: file },
        message: `The debugger debugs ${this.file}.`,
      }));
    }
    this.requested = breakpoints;
    if (!this.mdbg || this.typeNames.length === 0) {
      return breakpoints.map((breakpoint) => ({
        verified: false,
        line: breakpoint.line,
        source: { path: this.file },
      }));
    }
    return this.applyBreakpoints();
  }

  private applyBreakpoints(): DapBreakpoint[] {
    const mdbg = this.mdbg;
    if (!mdbg) return [];
    for (const requestId of this.breakpointRequests) {
      try {
        mdbg.clearEventRequest(EventKind.Breakpoint, requestId);
      } catch {
        // A request the agent already dropped.
      }
    }
    this.breakpointRequests = [];
    const points = this.sequencePoints();
    const results: DapBreakpoint[] = [];
    for (const breakpoint of this.requested) {
      if (breakpoint.condition) {
        results.push({
          verified: false,
          line: breakpoint.line,
          message: 'Conditional breakpoints are not supported by the C# wasm debugger.',
        });
        continue;
      }
      if (breakpoint.logMessage) {
        results.push({
          verified: false,
          line: breakpoint.line,
          message: 'Logpoints are not supported by the C# wasm debugger.',
        });
        continue;
      }
      const exact = points.filter((point) => point.line === breakpoint.line);
      const candidates = exact.length > 0
        ? exact
        : points.filter((point) => point.line > breakpoint.line).sort((left, right) => left.line - right.line);
      const point = candidates[0];
      if (!point) {
        results.push({
          verified: false,
          line: breakpoint.line,
          message: `No executable code at or after line ${breakpoint.line}.`,
        });
        continue;
      }
      try {
        const requestId = mdbg.setBreakpoint(point.methodId, point.ilOffset);
        this.breakpointRequests.push(requestId);
        results.push({ verified: true, line: point.line, source: { path: this.file } });
      } catch (error) {
        results.push({ verified: false, line: breakpoint.line, message: errorText(error) });
      }
    }
    return results;
  }

  /** Every executable sequence point of the loaded document, with its method. */
  private sequencePoints(): SequencePoint[] {
    const points: SequencePoint[] = [];
    for (const typeName of this.typeNames) {
      for (const typeId of this.getTypeIds(typeName)) points.push(...this.typeSequencePoints(typeId));
    }
    return points;
  }

  private typeSequencePoints(typeId: number): SequencePoint[] {
    const points: SequencePoint[] = [];
    for (const methodId of this.typeMethods(typeId)) {
      for (const point of this.methodDebugInfo(methodId)?.sequencePoints ?? []) {
        if (point.line > 0) points.push({ methodId, ilOffset: point.ilOffset, line: point.line });
      }
    }
    return points;
  }

  /* --------------------------- stopped-mode inspection -------------------- */

  threads(): DapThread[] {
    return [{ id: this.threadId, name: 'Main Thread' }];
  }

  stackTrace(threadId: number): DapStackTraceBody {
    const mdbg = this.mdbg;
    if (!this.stopped || !mdbg) return { stackFrames: [], totalFrames: 0 };
    const thread = threadId || this.threadId;
    const raw = mdbg.frames(thread);
    this.frames = [];
    const stackFrames: DapStackFrame[] = [];
    for (const frame of raw) {
      const info = this.methodDebugInfo(frame.methodId);
      const line = info ? lineAt(info, frame.ilOffset) : 0;
      if (line <= 0) continue;
      const record: FrameRecord = {
        dapId: this.nextFrameId++,
        threadId: thread,
        mdbgFrameId: frame.frameId,
        methodId: frame.methodId,
        ilOffset: frame.ilOffset,
      };
      this.frames.push(record);
      stackFrames.push({
        id: record.dapId,
        name: this.methodName(frame.methodId),
        source: { name: baseName(this.file), path: this.file },
        line,
        column: 1,
      });
    }
    // Nothing had source info (e.g. a stop in the wrapper): keep the top frame
    // so the dock still shows where the runtime is.
    if (stackFrames.length === 0 && raw.length > 0) {
      const frame = raw[0];
      const record: FrameRecord = {
        dapId: this.nextFrameId++,
        threadId: thread,
        mdbgFrameId: frame.frameId,
        methodId: frame.methodId,
        ilOffset: frame.ilOffset,
      };
      this.frames.push(record);
      stackFrames.push({
        id: record.dapId,
        name: this.methodName(frame.methodId),
        line: 0,
        column: 1,
      });
    }
    return { stackFrames, totalFrames: stackFrames.length };
  }

  scopes(frameId: number): DapScope[] {
    if (!this.stopped || !this.frame(frameId)) return [];
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: frameId,
        expensive: false,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    const frame = this.frame(variablesReference);
    if (!this.stopped || !frame) return [];
    return this.frameVariables(frame).map((entry) => this.toDapVariable(entry));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    if (!this.mdbg || !this.stopped) {
      throw new Error('The C# debugger is not stopped in a frame.');
    }
    const frame = frameId !== undefined ? this.frame(frameId) : this.frames[0];
    if (!frame) throw new Error('No stopped frame is available.');
    const { parameters, args } = this.evalParameters(frame);
    const methodId = this.compileEval(expression, parameters);
    const result = this.mdbg.invokeStatic(methodId, args);
    if (result.exception) {
      throw new Error(`The expression threw ${this.formatValue(result.exception)}`);
    }
    return result.value
      ? { result: this.formatValue(result.value), variablesReference: 0 }
      : { result: '', variablesReference: 0 };
  }

  /** The frame's values that the expression can name, with their C# types. */
  private evalParameters(frame: FrameRecord): {
    parameters: { type: string; name: string }[];
    args: Uint8Array[];
  } {
    const parameters: { type: string; name: string }[] = [];
    const args: Uint8Array[] = [];
    const seen = new Set<string>();
    for (const entry of this.frameVariables(frame)) {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(entry.name) || seen.has(entry.name)) continue;
      const type = this.csharpTypeName(entry.typeId);
      if (!type) continue;
      seen.add(entry.name);
      parameters.push({ type, name: entry.name });
      args.push(entry.raw.bytes);
    }
    return { parameters, args };
  }

  /** Compiles the expression in the runtime; returns the generated method id. */
  private compileEval(expression: string, parameters: { type: string; name: string }[]): number {
    const mdbg = this.mdbg;
    if (!mdbg) throw new Error('The C# debugger is not attached.');
    const compiled = this.invokeWrapperString('CompileEval', JSON.stringify({ expression, parameters }));
    if (compiled.startsWith(ERROR_MARKER)) {
      throw new Error(
        `${compiled.slice(ERROR_MARKER.length).trim()} (parameters: ${JSON.stringify(parameters)})`,
      );
    }
    const typeIds = this.getTypeIds(compiled);
    const methodIds = typeIds.flatMap((typeId) =>
      mdbg.typeMethodsByName(typeId, 'Eval', ANY_METHOD_FLAGS),
    );
    if (methodIds.length === 0) {
      const listed = typeIds.flatMap((typeId) => this.typeMethods(typeId).map((id) => this.methodName(id)));
      throw new Error(
        `The expression did not compile (type '${compiled}' ids [${typeIds.join(', ')}] methods [${listed.join(', ')}]).`,
      );
    }
    return methodIds[0];
  }

  /* ------------------------------ MDBG events ----------------------------- */

  /** The runtime's pause callback: one composite MDBG event packet. */
  private handleMonoEvent(packet: Uint8Array): void {
    if (this.disconnected) return;
    let events: MdbgEvent[];
    try {
      events = parseEventPacket(packet).events;
    } catch {
      return;
    }
    for (const event of events) this.handleEvent(event);
  }

  private handleEvent(event: MdbgEvent): void {
    const threadId = event.threadId || this.threadId;
    if (event.kind === EventKind.UserBreak) {
      this.handleUserBreak(threadId);
      return;
    }
    if (event.kind !== EventKind.Breakpoint && event.kind !== EventKind.Step) return;
    // A Mono step request keeps firing on every sequence point until it is
    // cleared, unlike a DAP step which stops once.
    if (event.kind === EventKind.Step) this.clearStep(event.requestId);
    this.enterStop(event.kind === EventKind.Step ? 'step' : 'breakpoint', threadId);
  }

  private handleUserBreak(threadId: number): void {
    if (!this.stopOnEntry) return;
    this.stopOnEntry = false;
    this.enterStop('entry', threadId);
  }

  /** Blocks the runtime in the DAP mailbox until the page resumes it. */
  private enterStop(reason: string, threadId: number): void {
    const host = this.host;
    if (!host || this.disconnected) return;
    this.threadId = threadId || 1;
    this.frames = [];
    this.stopped = true;
    let resume: ResumeCommand = 'continue';
    try {
      resume = host.stopped(reason, { threadId: this.threadId });
    } finally {
      this.stopped = false;
    }
    if (this.disconnected) return;
    const mdbg = this.mdbg;
    if (!mdbg) return;
    this.clearStep();
    if (resume === 'next') this.stepRequestId = mdbg.setStep(this.threadId, StepDepth.Over);
    else if (resume === 'stepIn') this.stepRequestId = mdbg.setStep(this.threadId, StepDepth.Into);
    else if (resume === 'stepOut') this.stepRequestId = mdbg.setStep(this.threadId, StepDepth.Out);
  }

  private clearStep(requestId?: number): void {
    const id = requestId ?? this.stepRequestId;
    if (id === null || id === undefined || !this.mdbg) return;
    try {
      this.mdbg.clearEventRequest(EventKind.Step, id);
    } catch {
      // The agent already dropped the request.
    }
    if (this.stepRequestId === id) this.stepRequestId = null;
  }

  /* ------------------------------ frame helpers --------------------------- */

  private frame(frameId: number): FrameRecord | undefined {
    return this.frames.find((frame) => frame.dapId === frameId);
  }

  /** Parameters and in-scope locals of the frame, with their live values. */
  private frameVariables(frame: FrameRecord): VariableEntry[] {
    const mdbg = this.mdbg;
    if (!mdbg) return [];
    const entries: { name: string; typeId: number; index: number }[] = [];
    try {
      const parameters = mdbg.paramInfo(frame.methodId);
      parameters.typeIds.forEach((typeId, index) => {
        const name = parameters.names[index] || `arg${index}`;
        entries.push({ name, typeId, index: -(index + 1) });
      });
    } catch {
      // Methods without a header (runtime internals) have no parameters.
    }
    try {
      const locals = mdbg.localsInfo(frame.methodId);
      for (const local of locals.locals) {
        if (local.startOffset <= frame.ilOffset && frame.ilOffset < local.endOffset) {
          entries.push({ name: local.name, typeId: local.typeId, index: local.index });
        }
      }
    } catch {
      // No local variable info for this method.
    }
    if (entries.length === 0) return [];
    let values: MdbgRawValue[];
    try {
      values = mdbg.frameValues(frame.threadId, frame.mdbgFrameId, entries.map((entry) => entry.index));
    } catch {
      return [];
    }
    return entries.flatMap((entry, index) => {
      const raw = values[index];
      return raw ? [{ name: entry.name, typeId: entry.typeId, raw }] : [];
    });
  }

  private toDapVariable(entry: VariableEntry): DapVariable {
    const type = this.typeName(entry.typeId);
    return {
      name: entry.name,
      value: this.formatValue(entry.raw.value, type),
      type,
      variablesReference: 0,
    };
  }

  /** Human-readable rendering of a debugger value. */
  private formatValue(value: MdbgValue, typeName?: string): string {
    if (value.elementType === ElementType.Null) return 'null';
    if (value.elementType === ElementType.String) return this.formatString(value, typeName);
    if (value.elementType === ElementType.ValueType) return this.formatValueType(value, typeName);
    const primitive = PRIMITIVE_FORMATTERS[value.elementType];
    if (primitive) return primitive(value);
    return typeName ? `{${typeName}}` : `Object #${value.objectId ?? 0}`;
  }

  private formatString(value: MdbgValue, typeName?: string): string {
    try {
      return JSON.stringify(this.mdbg!.stringValue(value.objectId ?? 0));
    } catch {
      return typeName ?? 'string';
    }
  }

  private formatValueType(value: MdbgValue, typeName?: string): string {
    if (value.fields?.length === 1) return this.formatValue(value.fields[0], typeName);
    return typeName ? `{${typeName}}` : '{value}';
  }

  /* ------------------------------ MDBG helpers ---------------------------- */

  private methodDebugInfo(methodId: number): MdbgMethodDebugInfo | null {
    const cached = this.methods.get(methodId);
    if (cached) return cached.debugInfo;
    let name = '';
    try {
      name = this.mdbg?.methodName(methodId) ?? '';
    } catch {
      name = '';
    }
    let debugInfo: MdbgMethodDebugInfo | null = null;
    try {
      debugInfo = this.mdbg?.methodDebugInfo(methodId) ?? null;
    } catch {
      debugInfo = null;
    }
    this.methods.set(methodId, { name, debugInfo });
    return debugInfo;
  }

  private methodName(methodId: number): string {
    this.methodDebugInfo(methodId);
    return this.methods.get(methodId)?.name || `method ${methodId}`;
  }

  private typeMethods(typeId: number): number[] {
    try {
      return this.mdbg?.typeMethods(typeId) ?? [];
    } catch {
      return [];
    }
  }

  private getTypeIds(name: string): number[] {
    const cached = this.typeIdsByName.get(name);
    if (cached) return cached;
    const ids = new Set<number>();
    const candidates = name.includes('+') ? [name, name.replaceAll('+', '.')] : [name];
    for (const candidate of candidates) {
      try {
        for (const id of this.mdbg?.getTypes(candidate) ?? []) ids.add(id);
      } catch {
        // Not a type name the runtime can resolve; try the next form.
      }
    }
    const resolved = [...ids];
    this.typeIdsByName.set(name, resolved);
    return resolved;
  }

  private typeName(typeId: number): string | undefined {
    return this.csharpTypeName(typeId) ?? undefined;
  }

  /** A C#-usable name for the type, or null when MDBG's name is not one. */
  private csharpTypeName(typeId: number): string | null {
    if (this.typeNamesById.has(typeId)) return this.typeNamesById.get(typeId) ?? null;
    let name: string | null = null;
    try {
      const info = this.mdbg?.typeInfo(typeId);
      const full = info?.fullName ?? '';
      // Generic arity markers, assembly-qualified arguments and nested `+`
      // names are not C# type syntax.
      if (full && !full.includes('`') && !full.includes('[[') && !full.includes('+')) name = full;
    } catch {
      name = null;
    }
    this.typeNamesById.set(typeId, name);
    return name;
  }

  /** Invokes a `__CodebroDebugState` method that takes one string and returns a string. */
  private invokeWrapperString(method: string, argument: string): string {
    const mdbg = this.mdbg;
    if (!mdbg) throw new Error('The C# debugger is not attached.');
    const methodIds = this.getTypeIds('__CodebroDebugState').flatMap((typeId) =>
      mdbg.typeMethodsByName(typeId, method, ANY_METHOD_FLAGS),
    );
    if (methodIds.length === 0) {
      throw new Error(`The debug wrapper no longer exposes ${method}.`);
    }
    const stringId = mdbg.createString(argument);
    const result = mdbg.invokeStatic(methodIds[0], [mdbg.stringValueBytes(stringId)]);
    if (result.exception) {
      throw new Error(`The debug wrapper failed: ${this.formatValue(result.exception)}`);
    }
    const value = result.value;
    if (!value || value.elementType !== ElementType.String || value.objectId === undefined) {
      throw new Error(
        `The debug wrapper returned no string (raw ${hex(result.raw)}, element ${value?.elementType ?? -1}).`,
      );
    }
    return mdbg.stringValue(value.objectId);
  }

  /* -------------------------------- plumbing ------------------------------ */

  private async runCode(source: string): Promise<CSharpRunResult> {
    return parseRunResult(await invokeCSharp('RunCode', source, ''));
  }

  /** Forwards the runtime's captured console output as DAP output events. */
  private emitRunResult(result: CSharpRunResult): void {
    for (const line of (result.output ?? '').split('\n')) this.emitOutputLine(line);
    for (const error of result.errors ?? []) this.emitDiagnostic(error);
  }

  private emitOutputLine(line: string): void {
    if (!line.trim()) return;
    if (line.startsWith(ERROR_MARKER)) {
      this.host?.output(line.slice(ERROR_MARKER.length), 'stderr');
      return;
    }
    this.host?.output(line);
  }

  private emitDiagnostic(error: NonNullable<CSharpRunResult['errors']>[number]): void {
    const where = error.line ? ` (line ${error.line}${error.column ? `:${error.column}` : ''})` : '';
    const text = `${error.id ? `${error.id}: ` : ''}${error.message}${where}`;
    this.host?.output(text, error.severity === 'Warning' ? 'stdout' : 'stderr');
  }
}

/** Renders the primitive element types; the rest are handles or value types. */
const PRIMITIVE_FORMATTERS: Record<number, (value: MdbgValue) => string> = {
  [ElementType.Boolean]: (value) => (value.primitive ? 'true' : 'false'),
  [ElementType.Char]: (value) => JSON.stringify(String.fromCharCode(Number(value.primitive))),
  [ElementType.I1]: (value) => String(Number(value.primitive)),
  [ElementType.I2]: (value) => String(Number(value.primitive)),
  [ElementType.I4]: (value) => String(Number(value.primitive)),
  [ElementType.U1]: (value) => String(Number(value.primitive) >>> 0),
  [ElementType.U2]: (value) => String(Number(value.primitive) >>> 0),
  [ElementType.U4]: (value) => String(Number(value.primitive) >>> 0),
  [ElementType.I8]: (value) => String(value.primitive),
  [ElementType.U8]: (value) => String(value.primitive),
  [ElementType.R4]: (value) => String(floatFromBits(Number(value.primitive), 4)),
  [ElementType.R8]: (value) => String(floatFromBits(value.primitive as bigint, 8)),
};

/** The first sequence point at or before an IL offset. */
function lineAt(info: MdbgMethodDebugInfo, ilOffset: number): number {
  let line = 0;
  for (const point of info.sequencePoints) {
    if (point.ilOffset > ilOffset) break;
    if (point.line > 0) line = point.line;
  }
  return line;
}

/** Reinterprets the primitive payload of a float value. */
function floatFromBits(bits: number | bigint, size: 4 | 8): number {
  const view = new DataView(new ArrayBuffer(8));
  if (size === 4) {
    view.setInt32(0, Number(bits));
    return view.getFloat32(0);
  }
  view.setBigInt64(0, BigInt(bits));
  return view.getFloat64(0);
}

export function create(): DebugBackend {
  return new CSharpDebugBackend();
}
