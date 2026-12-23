/**
 * Swift debug backend hosted in a debug worker, no VM.
 *
 * The Swift toolchain compiles the document to wasm with DWARF (see
 * `runtime.ts`), and this backend runs it with probes injected at the
 * line-table statement addresses (see `instrument.ts`). A probe calls the JS
 * hook with its site id and the enclosing function's frame-base local; the
 * hook decides whether the site is a stop, publishes the frames and locals,
 * and blocks in the DAP mailbox until the page resumes. While it is blocked
 * the program is frozen inside the wasm call, so inspection reads the live
 * memory through the DWARF `fbreg` offsets.
 *
 * The stack is read from V8's wasm frames in `Error.stack` (no CFI exists in
 * the module to unwind any other way); the top frame comes from the probe and
 * outer frames are mapped back through the instrumenter's address map.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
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
import type {
  BackendHost,
  DebugBackend,
  LaunchArguments,
  ResumeCommand,
} from '../../worker/backend';
import {
  buildDwarfProgram,
  evaluateLocation,
  frameBaseSlot,
  functionAt,
  outerFunctionAt,
  parseDebugInfo,
  parseLineTable,
  rowAt,
  variablesAt,
  type DwarfFunction,
  type DwarfProgram,
  type LineRow,
  type LineTable,
} from './dwarf';
import {
  instrumentModule,
  type InstrumentedModule,
  type InstrumentedProbe,
  type ProbeRequest,
} from './instrument';
import { bufferSource } from './leb';
import { compileSwiftProgram } from './runtime';
import { directory, WasiShim } from './wasi';
import { evaluateExpression, formatScalar, readScalar } from './values';

export const languages: LanguageId[] = ['swift'];

/** One wasm frame read from V8's stack trace. */
interface WasmFrame {
  functionIndex: number;
  /** DWARF address (code payload offset) of the call instruction. */
  address: number;
  line: number;
  name: string;
}

/** One frame shown in the DAP stack, captured at a stop. */
interface StopFrame {
  id: number;
  name: string;
  line: number;
  column: number;
  address: number;
}

/** Stepping state set by the last resume command. */
interface StepState {
  mode: 'next' | 'stepIn' | 'stepOut';
  line: number;
  depth: number;
}

/** Reads a named custom section of a compiled wasm module. */
function customSection(module: WebAssembly.Module, name: string): Uint8Array {
  const sections = WebAssembly.Module.customSections(module, name);
  return sections.length ? new Uint8Array(sections[0]) : new Uint8Array(0);
}

class SwiftDebugBackend implements DebugBackend {
  readonly languages = languages;

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsSetVariable: false,
  };

  private host: BackendHost | null = null;
  private file = '';
  private stopOnEntry = false;
  private disconnected = false;

  private lineTable: LineTable | null = null;
  private dwarf: DwarfProgram | null = null;
  private instrumented: InstrumentedModule | null = null;
  private probesById = new Map<number, InstrumentedProbe>();
  private probesByLine = new Map<number, InstrumentedProbe[]>();
  private module: WebAssembly.Module | null = null;
  private memory: WebAssembly.Memory | null = null;

  private readonly breakpointsByFile = new Map<string, Breakpoint[]>();
  private step: StepState | null = null;
  private skipSite = -1;
  private entryPending = false;

  /** Snapshot served synchronously while the runtime is blocked. */
  private frames: StopFrame[] = [];
  private locals: DapVariable[] = [];
  private localNumbers = new Map<string, number>();

  private stdoutPending = '';
  private stderrPending = '';

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    this.stopOnEntry = args.stopOnEntry === true;
    this.disconnected = false;
    this.breakpointsByFile.clear();

    const program = await compileSwiftProgram(args.code);
    const module = await WebAssembly.compile(bufferSource(program));
    const lineTable = parseLineTable(customSection(module, '.debug_line'));
    const dwarf = buildDwarfProgram(
      parseDebugInfo(
        customSection(module, '.debug_info'),
        customSection(module, '.debug_abbrev'),
        customSection(module, '.debug_str'),
      ),
      customSection(module, '.debug_ranges'),
    );
    this.lineTable = lineTable;
    this.dwarf = dwarf;

    const instrumented = instrumentModule(program, this.probeRequests(lineTable, dwarf));
    this.instrumented = instrumented;
    this.probesById = new Map(instrumented.probes.map((probe) => [probe.id, probe]));
    this.probesByLine = new Map();
    for (const probe of instrumented.probes) {
      const list = this.probesByLine.get(probe.line) ?? [];
      list.push(probe);
      this.probesByLine.set(probe.line, list);
    }
    this.module = await WebAssembly.compile(bufferSource(instrumented.bytes));
  }

  /** Statement sites of the user's source, with their frame-base slots. */
  private probeRequests(lineTable: LineTable, dwarf: DwarfProgram): ProbeRequest[] {
    const requests: ProbeRequest[] = [];
    const seen = new Set<number>();
    for (const sequence of lineTable.sequences) {
      for (const row of sequence.rows) {
        const request = this.probeFor(row, lineTable, dwarf, seen);
        if (request) requests.push(request);
      }
    }
    return requests;
  }

  /** One statement site, or null when the row is not a debuggable user line. */
  private probeFor(
    row: LineRow,
    lineTable: LineTable,
    dwarf: DwarfProgram,
    seen: Set<number>,
  ): ProbeRequest | null {
    if (row.endSequence || !row.isStmt || row.line <= 0) return null;
    if (seen.has(row.address)) return null;
    const fileName = lineTable.files[row.file - 1] ?? '';
    if (fileName.includes('<compiler-generated>')) return null;
    seen.add(row.address);
    const fn = outerFunctionAt(dwarf, row.address);
    const slot = fn ? frameBaseSlot(fn.frameBase) : null;
    return {
      address: row.address,
      line: row.line,
      frameBaseLocal: slot?.kind === 'local' ? slot.index : null,
      frameBaseGlobal: slot?.kind === 'global' ? slot.index : null,
    };
  }

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const supported = !file || file === this.file;
    this.breakpointsByFile.set(
      file,
      breakpoints.map((breakpoint) => ({ ...breakpoint, file })),
    );
    return breakpoints.map((breakpoint) => {
      const sites = this.probesByLine.get(breakpoint.line) ?? [];
      const verified = supported && sites.length > 0;
      return {
        verified,
        line: breakpoint.line,
        ...(verified
          ? {}
          : {
              message: supported
                ? `No executable Swift statement on line ${breakpoint.line}.`
                : `Breakpoints are only supported in ${this.file}`,
            }),
      };
    });
  }

  async start(): Promise<void> {
    const module = this.module;
    if (!module) throw new Error('The Swift program was not launched.');
    this.disconnected = false;
    this.step = null;
    this.skipSite = -1;
    this.entryPending = this.stopOnEntry;
    this.frames = [];
    this.locals = [];
    this.localNumbers.clear();

    const wasi = new WasiShim({
      args: ['program.wasm'],
      env: {},
      preopens: [{ path: '/', tree: directory() }],
      onStdout: (text) => this.writeOutput(text, 'stdout'),
      onStderr: (text) => this.writeOutput(text, 'stderr'),
    });
    const instance = await WebAssembly.instantiate(module, {
      wasi_snapshot_preview1: wasi.wasiImport,
      wasi_unstable: wasi.wasiImport,
      __codebro: { hook: (site: number, fb: number) => this.onHook(site, fb) },
    });
    this.memory = instance.exports.memory as WebAssembly.Memory;
    try {
      const code = wasi.start(instance);
      if (code !== 0) this.host?.output(`Process exited with code ${code}`, 'stderr');
    } finally {
      this.flushOutput();
      this.memory = null;
    }
  }

  disconnect(): void {
    this.disconnected = true;
    this.step = null;
    this.frames = [];
    this.locals = [];
    this.localNumbers.clear();
  }

  /* -------------------------------- output -------------------------------- */

  private writeOutput(text: string, category: 'stdout' | 'stderr'): void {
    if (!text) return;
    const pending = category === 'stdout' ? this.stdoutPending + text : this.stderrPending + text;
    const lines = pending.split('\n');
    const rest = lines.pop() ?? '';
    if (category === 'stdout') this.stdoutPending = rest;
    else this.stderrPending = rest;
    for (const line of lines) this.host?.output(`${line}\n`, category);
  }

  private flushOutput(): void {
    if (this.stdoutPending) {
      this.host?.output(this.stdoutPending, 'stdout');
      this.stdoutPending = '';
    }
    if (this.stderrPending) {
      this.host?.output(this.stderrPending, 'stderr');
      this.stderrPending = '';
    }
  }

  /* --------------------------------- hook --------------------------------- */

  /** Called from wasm at a probe: decides, stops, and resumes. */
  private onHook(siteId: number, fb: number): void {
    if (this.disconnected) return;
    const probe = this.probesById.get(siteId);
    if (!probe) return;
    const stack = this.captureStack();
    const depth = Math.max(1, stack.length);
    if (this.entryPending) {
      this.entryPending = false;
      this.stopAt(probe, fb, stack, 'entry', depth);
      return;
    }
    if (this.host?.pauseRequested()) {
      this.stopAt(probe, fb, stack, 'pause', depth);
      return;
    }
    const reason = this.stopReason(probe.line, siteId, depth);
    if (reason) this.stopAt(probe, fb, stack, reason, depth);
  }

  private stopReason(line: number, siteId: number, depth: number): string | null {
    const step = this.step;
    if (step) {
      if (step.mode === 'next' && depth <= step.depth && line !== step.line) return 'step';
      if (step.mode === 'stepIn' && line !== step.line) return 'step';
      if (step.mode === 'stepOut' && depth < step.depth) return 'step';
    }
    if (siteId !== this.skipSite && this.breakpointAt(line)) return 'breakpoint';
    return null;
  }

  private breakpointAt(line: number): Breakpoint | null {
    for (const [file, breakpoints] of this.breakpointsByFile) {
      if (file && file !== this.file) continue;
      const found = breakpoints.find((breakpoint) => breakpoint.line === line);
      if (found) return found;
    }
    return null;
  }

  private stopAt(
    probe: InstrumentedProbe,
    fb: number,
    stack: WasmFrame[],
    reason: string,
    depth: number,
  ): void {
    this.frames = this.buildFrames(probe, stack);
    this.locals = this.readLocals(probe, fb);
    this.flushOutput();
    const command: ResumeCommand = this.host?.stopped(reason) ?? 'continue';
    if (command === 'continue') {
      this.step = null;
      this.skipSite = probe.id;
    } else {
      this.step = { mode: command, line: probe.line, depth };
      this.skipSite = -1;
    }
    this.frames = [];
    this.locals = [];
    this.localNumbers.clear();
  }

  /* -------------------------------- stack --------------------------------- */

  /** Parses V8's wasm frames and maps them back to DWARF addresses. */
  private captureStack(): WasmFrame[] {
    const instrumented = this.instrumented;
    const dwarf = this.dwarf;
    const lineTable = this.lineTable;
    if (!instrumented || !dwarf || !lineTable) return [];
    const frames: WasmFrame[] = [];
    const stack = new Error().stack ?? '';
    for (const text of stack.split('\n')) {
      const match = /wasm-function\[(\d+)\]:0x([0-9a-f]+)/.exec(text);
      if (!match) continue;
      const fileOffset = Number.parseInt(match[2], 16);
      const address = instrumented.addressMap.originalAddress(fileOffset - instrumented.codeStart);
      const fn = functionAt(dwarf, address);
      frames.push({
        functionIndex: Number(match[1]),
        address,
        line: rowAt(lineTable, address)?.line ?? 0,
        name: fn?.name ?? 'main',
      });
    }
    return frames;
  }

  private buildFrames(probe: InstrumentedProbe, stack: WasmFrame[]): StopFrame[] {
    const topFunction = functionAt(this.dwarf as DwarfProgram, probe.address);
    const frames: StopFrame[] = [
      {
        id: 1,
        name: topFunction?.name ?? 'main',
        line: probe.line,
        column: 1,
        address: probe.address,
      },
    ];
    for (let index = 1; index < stack.length; index++) {
      const frame = stack[index];
      if (frame.address === probe.address && frame.line === probe.line) continue;
      frames.push({
        id: frames.length + 1,
        name: frame.name,
        line: frame.line,
        column: 1,
        address: frame.address,
      });
    }
    return frames;
  }

  /* -------------------------------- locals -------------------------------- */

  /** Reads the stopped function's visible variables through their locations. */
  private readLocals(probe: InstrumentedProbe, fb: number): DapVariable[] {
    const dwarf = this.dwarf;
    const memory = this.memory;
    if (!dwarf || !memory || fb === 0) return [];
    const fn = outerFunctionAt(dwarf, probe.address);
    if (!fn) return [];
    return this.variablesOf(fn, fb, probe.address);
  }

  private variablesOf(fn: DwarfFunction, fb: number, address: number): DapVariable[] {
    const dwarf = this.dwarf;
    const memory = this.memory;
    if (!dwarf || !memory) return [];
    const view = new DataView(memory.buffer);
    const byName = new Map<string, DapVariable>();
    for (const variable of variablesAt(fn, address)) {
      const location = evaluateLocation(variable.location);
      let target: number | null = null;
      if (location.kind === 'fbreg') target = fb + location.offset;
      else if (location.kind === 'address') target = location.address;
      if (target === null) continue;
      const type = dwarf.typeOf(variable.typeOffset);
      const size =
        type?.byteSize && [1, 2, 4, 8].includes(type.byteSize) ? type.byteSize : 4;
      byName.set(variable.name, {
        name: variable.name,
        value: formatScalar(view, target, size),
        ...(type?.name ? { type: type.name } : {}),
        variablesReference: 0,
      });
      this.localNumbers.set(variable.name, readScalar(view, target, size));
    }
    return [...byName.values()];
  }

  /* --------------------------- sync inspection ---------------------------- */

  threads(): DapThread[] {
    return [{ id: 1, name: 'main' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    const stackFrames: DapStackFrame[] = this.frames.map((frame) => ({
      id: frame.id,
      name: frame.name,
      source: { name: this.file.split('/').pop() ?? this.file, path: this.file },
      line: frame.line,
      column: frame.column,
    }));
    return { stackFrames, totalFrames: stackFrames.length };
  }

  scopes(frameId: number): DapScope[] {
    const frame = this.frames.find((candidate) => candidate.id === frameId);
    if (!frame || frameId !== 1) return [];
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: 1,
        expensive: false,
        namedVariables: this.locals.length,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    return variablesReference === 1 ? this.locals : [];
  }

  evaluate(expression: string, _frameId?: number): DapEvaluateBody {
    const value = evaluateExpression(expression, (name) => this.localNumbers.get(name));
    return { result: String(value), variablesReference: 0 };
  }
}

export function create(): DebugBackend {
  return new SwiftDebugBackend();
}
