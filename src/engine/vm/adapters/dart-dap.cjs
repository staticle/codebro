#!/usr/bin/env node
/**
 * codebro's Dart DAP adapter.
 *
 * Runs on the guest's node and speaks the Debug Adapter Protocol on
 * stdin/stdout. The debuggee is the Dart VM from the vendored SDK
 * (/opt/dart-sdk/bin/dartvm): it is started with the VM service enabled and
 * paused on start, and this adapter bridges DAP to the VM service protocol
 * (JSON-RPC over a WebSocket, shared client in ws-transport.cjs).
 *
 * The Dart VM has no DAP server of its own, so the mapping is done here:
 * breakpoints, stack frames, scopes, variable expansion, evaluation and
 * stepping all become VM service calls. Only the DAP surface the codebro debug
 * dock uses is implemented.
 */
'use strict';

const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { DapSession, debugCapabilities, emitEvent, errorMessage, launchTarget, readRequests, requestedBreakpoints } = require('./dap-transport.cjs');
const { connectWebSocket } = require('./ws-transport.cjs');

const THREAD_ID = 1;
/** The vendored SDK's raw VM executable (the debug spec sets DART_VM). */
const DART_VM = process.env.DART_VM || '/opt/dart-sdk/bin/dartvm';
/** The VM service takes a while to listen under emulation. */
const CONNECT_TIMEOUT_MS = 150_000;
const CONNECT_RETRY_MS = 250;
/**
 * How many step points on one line a step-over follows before it shows the
 * stop anyway. A statement can have several (the VM reports each), but a loop
 * that never changes line must not spin forever.
 */
const MAX_STEP_REPEATS = 10;
/** Stack frames fetched for DAP stack traces and step comparisons. */
const STACK_LIMIT = 100;
/** Kinds whose values have no expandable object id. */
const PRIMITIVE_KINDS = new Set(['Null', 'Bool', 'Int', 'Double', 'String', 'Sentinel']);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** A loopback port the VM service can bind; the OS picks a free one. */
function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/* ----------------------------- VM service ------------------------------- */

/** JSON-RPC client over the Dart VM service WebSocket. */
class VmService {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
    socket.onmessage = (text) => this.receive(text);
    socket.onclose = () => this.failPending(new Error('The Dart VM service closed'));
  }

  send(method, params = {}) {
    if (this.socket.closed) return Promise.reject(new Error('The Dart VM service is not connected'));
    const id = String(this.nextId++);
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      try {
        this.socket.send(JSON.stringify({ jsonrpc: '2.0', id, method, params }));
      } catch (error) {
        this.pending.delete(id);
        reject(error);
      }
    });
  }

  onEvent(listener) {
    this.listeners.push(listener);
  }

  listen(streamId) {
    return this.send('streamListen', { streamId });
  }

  receive(text) {
    let message;
    try {
      message = JSON.parse(text);
    } catch {
      return;
    }
    if (message.id !== undefined) {
      this.receiveResponse(message);
      return;
    }
    if (message.method !== 'streamNotify') return;
    for (const listener of this.listeners) listener(message.params.event);
  }

  receiveResponse(message) {
    const pending = this.pending.get(message.id);
    if (!pending) return;
    this.pending.delete(message.id);
    if (message.error) {
      pending.reject(new Error(message.error.message ?? `${pending.method} failed`));
    } else {
      pending.resolve(message.result ?? {});
    }
  }

  failPending(error) {
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }
}

/* --------------------------- value formatting --------------------------- */

const COLLECTION_KINDS = new Set(['List', 'Map']);

/** Human-readable text for an InstanceRef (the VM omits valueAsString for objects). */
function instanceValue(ref) {
  if (!ref) return 'undefined';
  if (ref.valueAsString !== undefined) return ref.valueAsString;
  if (ref.kind === 'Null') return 'null';
  const name = ref.class?.name;
  if (name && COLLECTION_KINDS.has(ref.kind) && ref.length !== undefined) {
    return `${name}(${ref.length})`;
  }
  return name ?? ref.kind ?? 'unknown';
}

/** Whether the value has fields/elements the Variables panel can expand. */
function instanceExpandable(ref) {
  return Boolean(ref?.id) && !PRIMITIVE_KINDS.has(ref.kind);
}

/** DAP evaluate result for a failed expression: one useful line, no VM noise. */
function evaluationError(message) {
  const text = String(message ?? 'Evaluation failed')
    .replace(/^Unhandled exception:\s*/, '')
    .split('\n')[0];
  return { result: text, type: 'error', variablesReference: 0 };
}

/** Child entries of a fully loaded Instance, as {name, value} pairs. */
function instanceChildren(instance) {
  if (Array.isArray(instance.associations) && instance.associations.length > 0) {
    return instance.associations.map((entry) => ({
      name: `[${instanceValue(entry.key)}]`,
      value: entry.value,
    }));
  }
  if (Array.isArray(instance.elements) && instance.elements.length > 0) {
    return instance.elements.map((element, index) => ({ name: `[${index}]`, value: element }));
  }
  if (Array.isArray(instance.fields)) {
    return instance.fields
      .filter((field) => field.value)
      .map((field) => ({
        name: field.decl?.name ?? field.name ?? '?',
        value: field.value,
      }));
  }
  return [];
}

/** Guest path for a VM service script URI. */
function scriptPath(uri) {
  if (uri && uri.startsWith('file://')) {
    try {
      return fileURLToPath(uri);
    } catch {
      return uri.replace(/^file:\/\//, '');
    }
  }
  return uri;
}

/* ------------------------------ DAP session ------------------------------ */

/** One Dart debug session: DAP in, VM service and the dartvm process out. */
class DebugSession extends DapSession {
  constructor() {
    super();
    this.vm = null;
    this.child = null;
    this.isolateId = null;
    this.port = 0;
    this.program = '';
    this.cwd = '/work';
    this.stopOnEntry = false;
    this.started = false;
    this.paused = false;
    this.lastStep = null;
    this.terminated = false;
    this.exited = false;
    this.breakpoints = new Map();
    this.dartBreakpoints = new Map();
    this.frames = new Map();
    this.nextFrameId = 1;
    this.handles = new Map();
    this.nextHandle = 1;
    this.stdoutBuffer = '';
    this.stderrBuffer = '';
    /** Where the paused frame was when the current step was issued. */
    this.stepOrigin = null;
    this.stepRepeats = 0;
    /** The top frame and stack depth when the current step was issued. */
    this.stepOriginFrame = null;
    this.stepOriginDepth = 0;
    /** The top frame and stack depth from the last stackTrace. */
    this.topFrame = null;
    this.topLocation = null;
    this.stackDepth = 0;
  }

  threads() {
    return { threads: [{ id: THREAD_ID, name: 'Dart' }] };
  }

  continue() {
    return this.resume(undefined);
  }

  next() {
    return this.resume('Over');
  }

  stepIn() {
    return this.resume('Into');
  }

  stepOut() {
    return this.resume('Out');
  }

  async pause() {
    if (!this.vm || !this.isolateId) throw new Error('The Dart debugger is not running');
    if (this.paused) return {};
    // A user pause is not the step in flight; report it as a pause instead of
    // letting the step filter re-issue the step.
    this.lastStep = null;
    this.stepOrigin = null;
    this.stepOriginFrame = null;
    this.stepOriginDepth = 0;
    await this.vm.send('pause', { isolateId: this.isolateId });
    return {};
  }

  /* ------------------------------ lifecycle ------------------------------ */

  initialize() {
    return debugCapabilities();
  }

  async launch(args) {
    const { program, cwd } = launchTarget(args);
    this.program = program;
    this.cwd = cwd;
    this.stopOnEntry = Boolean(args.stopOnEntry);
    try {
      await this.startDart();
    } catch (error) {
      this.finish();
      throw error;
    }
    emitEvent('initialized', {});
    return {};
  }

  async startDart() {
    this.port = await freePort();
    const child = spawn(
      DART_VM,
      [
        '--no-dds',
        `--enable-vm-service=${this.port}`,
        '--disable-service-auth-codes',
        '--pause-isolates-on-start',
        this.program,
      ],
      { cwd: this.cwd, stdio: ['ignore', 'pipe', 'pipe'] },
    );
    this.child = child;
    child.stdout.on('data', (chunk) => this.onOutput(chunk, 'stdout'));
    child.stderr.on('data', (chunk) => this.onOutput(chunk, 'stderr'));
    child.on('error', (error) => {
      emitEvent('output', { category: 'stderr', output: `${error.message}\n` });
      this.finish();
    });
    child.on('exit', (code, signal) => this.onChildExit(code, signal));

    const socket = await this.connect();
    const vm = new VmService(socket);
    this.vm = vm;
    await vm.listen('Debug');
    await vm.listen('Isolate');
    vm.onEvent((event) => this.onVmEvent(event));
    this.isolateId = await this.waitForIsolate();
  }

  /** Retries the WebSocket until the VM service listens (slow under emulation). */
  async connect() {
    const url = `ws://127.0.0.1:${this.port}/ws`;
    const deadline = Date.now() + CONNECT_TIMEOUT_MS;
    for (;;) {
      try {
        return await connectWebSocket(url);
      } catch (error) {
        if (this.exited) throw new Error('dartvm exited before the VM service started');
        if (this.terminated || Date.now() > deadline) {
          throw new Error(`The Dart VM service did not start: ${errorMessage(error)}`);
        }
        await sleep(CONNECT_RETRY_MS);
      }
    }
  }

  /** Waits until the main isolate is loaded and answering requests. */
  async waitForIsolate() {
    const deadline = Date.now() + CONNECT_TIMEOUT_MS;
    for (;;) {
      if (this.exited) throw new Error('dartvm exited before the Dart isolate started');
      try {
        const vm = await this.vm.send('getVM');
        const isolate = vm.isolates?.[0];
        if (isolate) {
          await this.vm.send('getIsolate', { isolateId: isolate.id });
          return isolate.id;
        }
      } catch (error) {
        if (Date.now() > deadline) throw error;
      }
      if (Date.now() > deadline) throw new Error('The Dart isolate did not start');
      await sleep(200);
    }
  }

  async configurationDone() {
    await this.reconcileBreakpoints().catch(() => undefined);
    this.started = true;
    if (this.stopOnEntry) {
      this.paused = true;
      emitEvent('stopped', { reason: 'entry', threadId: THREAD_ID, allThreadsStopped: true });
    } else if (this.isolateId) {
      await this.vm.send('resume', { isolateId: this.isolateId });
    }
    return {};
  }

  onChildExit(code, signal) {
    this.exited = true;
    this.flushOutput();
    if (this.terminated) return;
    if (code !== null) emitEvent('exited', { exitCode: code });
    else if (signal) emitEvent('output', { category: 'stderr', output: `[dartvm was killed by ${signal}]\n` });
    this.finish();
  }

  /** Emits `terminated` once and tears the VM service and debuggee down. */
  finish() {
    if (this.terminated) return;
    this.terminated = true;
    this.paused = false;
    this.lastStep = null;
    this.stepOrigin = null;
    this.stepOriginFrame = null;
    this.stepOriginDepth = 0;
    this.frames.clear();
    this.handles.clear();
    this.vm?.socket.close();
    if (this.child && this.child.exitCode === null && !this.exited) this.child.kill('SIGKILL');
    emitEvent('terminated', {});
  }

  async disconnect() {
    this.finish();
    return {};
  }

  /* -------------------------------- events -------------------------------- */

  onVmEvent(event) {
    switch (event.kind) {
      case 'PauseStart':
        // The debuggee is paused before main; hold it until the dock has set
        // its breakpoints and sent configurationDone.
        this.paused = true;
        return;
      case 'PauseBreakpoint':
      case 'PauseStep':
      case 'PauseInterrupted':
      case 'PauseException':
        this.onPause(event);
        return;
      case 'Resume':
        this.paused = false;
        this.frames.clear();
        this.handles.clear();
        emitEvent('continued', { threadId: THREAD_ID, allThreadsContinued: true });
        return;
      case 'IsolateExit':
        // The process exit handler reports the exit code and termination.
        this.paused = false;
        return;
      default:
        return;
    }
  }

  onPause(event) {
    if (!this.started) {
      this.paused = true;
      return;
    }
    this.paused = true;
    this.frames.clear();
    this.handles.clear();
    const reason = this.pauseReason(event);
    const step = this.lastStep;
    this.lastStep = null;
    if (step === 'Over' && this.advanceWithinLine()) return;
    if ((step === 'Into' || step === 'Out') && this.advanceUntilFrameChanged(step)) return;
    this.stepOrigin = null;
    this.stepOriginFrame = null;
    this.stepOriginDepth = 0;
    emitEvent('stopped', {
      reason,
      threadId: THREAD_ID,
      allThreadsStopped: true,
      text: event.exception ? instanceValue(event.exception) : undefined,
    });
  }

  /**
   * A step-over in Dart stops at every step point, and one statement can have
   * several on the same line, so the first stop is often the same line the
   * step started from. Keep stepping until the line changes, so `next` means
   * what the DAP client expects; the intermediate stops are not reported.
   */
  advanceWithinLine() {
    const origin = this.stepOrigin;
    if (!origin || this.stepRepeats >= MAX_STEP_REPEATS) return false;
    this.stepRepeats += 1;
    void this.stepWithinLine(origin);
    return true;
  }

  /**
   * Step-in and step-out stop at the same step points as a step-over: the VM
   * reports the call site before it enters the callee, and the return site
   * before it leaves. Keep stepping while the top frame is unchanged, so
   * `stepIn` really enters a function and `stepOut` really returns to its
   * caller. A deeper stack with the same function catches recursion, where
   * the function id alone would look unchanged.
   */
  advanceUntilFrameChanged(step) {
    const origin = this.stepOriginFrame;
    if (!origin || this.stepRepeats >= MAX_STEP_REPEATS) return false;
    this.stepRepeats += 1;
    void this.stepUntilFrameChanged(step, origin);
    return true;
  }

  async stepUntilFrameChanged(step, origin) {
    let stack;
    try {
      stack = await this.vm.send('getStack', { isolateId: this.isolateId, limit: STACK_LIMIT });
    } catch {
      stack = undefined;
    }
    const top = stack?.frames?.[0];
    const depth = stack?.frames?.length ?? 0;
    if (this.reachedStepTarget(step, origin, top, depth)) {
      this.paused = true;
      this.stepOrigin = null;
      this.stepOriginFrame = null;
      this.stepOriginDepth = 0;
      this.lastStep = null;
      this.topFrame = top ?? null;
      this.topLocation = this.locationOf(top);
      this.stackDepth = depth;
      emitEvent('stopped', {
        reason: 'step',
        threadId: THREAD_ID,
        allThreadsStopped: true,
      });
      return;
    }
    this.paused = false;
    this.lastStep = step;
    try {
      await this.vm.send('resume', { isolateId: this.isolateId, step });
    } catch (error) {
      this.paused = true;
      this.stepOrigin = null;
      this.stepOriginFrame = null;
      this.stepOriginDepth = 0;
      emitEvent('stopped', { reason: 'step', threadId: THREAD_ID, allThreadsStopped: true });
    }
  }

  /** Whether a paused frame is the step's destination, not another step point in the origin frame. */
  reachedStepTarget(step, origin, top, depth) {
    const identity = this.frameIdentity(top);
    if (!identity) return true;
    if (!this.sameFrame(origin, identity)) return true;
    if (this.stepOriginDepth === 0) return false;
    if (step === 'Into') return depth > this.stepOriginDepth;
    if (step === 'Out') return depth < this.stepOriginDepth;
    return false;
  }

  /** The parts of a VM stack frame that identify the function it executes. */
  frameIdentity(frame) {
    const fn = frame?.function;
    if (!fn) return null;
    return {
      id: typeof fn.id === 'string' ? fn.id : null,
      name: fn.qualifiedName || fn.name || '',
    };
  }

  sameFrame(a, b) {
    if (!a || !b) return false;
    if (a.id !== null && b.id !== null) return a.id === b.id;
    return a.name === b.name;
  }

  async stepWithinLine(origin) {
    let frame;
    try {
      const stack = await this.vm.send('getStack', { isolateId: this.isolateId, limit: 1 });
      frame = stack.frames?.[0];
    } catch {
      frame = undefined;
    }
    const location = this.locationOf(frame);
    if (!location || !this.sameLine(origin, location)) {
      // A real destination: report the stop the step was waiting for.
      this.paused = true;
      this.stepOrigin = null;
      this.lastStep = null;
      emitEvent('stopped', {
        reason: 'step',
        threadId: THREAD_ID,
        allThreadsStopped: true,
      });
      return;
    }
    this.stepOrigin = location;
    this.paused = false;
    this.lastStep = 'Over';
    try {
      await this.vm.send('resume', { isolateId: this.isolateId, step: 'Over' });
    } catch (error) {
      this.paused = true;
      emitEvent('stopped', { reason: 'step', threadId: THREAD_ID, allThreadsStopped: true });
    }
  }

  sameLine(origin, location) {
    return (
      (location.line ?? 1) === origin.line &&
      (location.script ?? '') === (origin.script ?? '')
    );
  }

  pauseReason(event) {
    if (this.lastStep) return 'step';
    if (event.kind === 'PauseInterrupted') return 'pause';
    if (event.kind === 'PauseException') return 'exception';
    return 'breakpoint';
  }

  onOutput(chunk, category) {
    const key = category === 'stderr' ? 'stderrBuffer' : 'stdoutBuffer';
    this[key] += chunk.toString('utf8');
    const lines = this[key].split(/\r?\n/);
    this[key] = lines.pop() ?? '';
    this.emitLines(lines, category);
  }

  emitLines(lines, category) {
    const kept = lines.filter((line) => line.length > 0 && !this.isServiceLine(line));
    if (kept.length === 0) return;
    emitEvent('output', { category, output: `${kept.join('\n')}\n` });
  }

  /** The VM service prints its address to stdout; it is not program output. */
  isServiceLine(line) {
    return /^The Dart VM service is listening on /.test(line);
  }

  flushOutput() {
    for (const [key, category] of [
      ['stdoutBuffer', 'stdout'],
      ['stderrBuffer', 'stderr'],
    ]) {
      if (this[key].length === 0) continue;
      this.emitLines([this[key]], category);
      this[key] = '';
    }
  }

  /* ---------------------------- breakpoints ------------------------------- */

  async setBreakpoints(args) {
    const { file, breakpoints: requested } = requestedBreakpoints(args);
    this.breakpoints.set(file, requested);
    if (!this.vm || !this.isolateId) {
      return {
        breakpoints: requested.map((breakpoint) => ({ verified: true, line: breakpoint.line })),
      };
    }
    const errors = await this.reconcileBreakpoints().catch(() => new Map());
    return {
      breakpoints: requested.map((breakpoint) => {
        const message = errors.get(breakpointKey(file, breakpoint));
        return {
          verified: !message,
          line: breakpoint.line,
          message,
          source: { path: file },
        };
      }),
    };
  }

  /** Brings the VM's breakpoint set in line with the dock's. */
  async reconcileBreakpoints() {
    const errors = new Map();
    if (!this.vm || !this.isolateId) return errors;
    const scripts = await this.scripts();
    const desired = [];
    for (const [file, breakpoints] of this.breakpoints) {
      for (const breakpoint of breakpoints) desired.push({ file, ...breakpoint });
    }
    const wanted = new Set(desired.map((breakpoint) => breakpointKey(breakpoint.file, breakpoint)));
    for (const [key, id] of [...this.dartBreakpoints]) {
      if (wanted.has(key)) continue;
      this.dartBreakpoints.delete(key);
      await this.vm.send('removeBreakpoint', { isolateId: this.isolateId, breakpointId: id }).catch(() => undefined);
    }
    for (const breakpoint of desired) {
      const key = breakpointKey(breakpoint.file, breakpoint);
      if (this.dartBreakpoints.has(key)) continue;
      const script = scripts.find((entry) => scriptPath(entry.uri) === breakpoint.file);
      if (!script) {
        errors.set(key, `No loaded Dart script for ${breakpoint.file}`);
        continue;
      }
      try {
        const result = await this.vm.send('addBreakpoint', {
          isolateId: this.isolateId,
          scriptId: script.id,
          line: breakpoint.line,
        });
        this.dartBreakpoints.set(key, result.id);
      } catch (error) {
        errors.set(key, errorMessage(error));
      }
    }
    return errors;
  }

  async scripts() {
    const list = await this.vm.send('getScripts', { isolateId: this.isolateId });
    return list.scripts ?? [];
  }

  /* ------------------------------ inspection ------------------------------ */

  async stackTrace(args) {
    if (!this.isolateId) throw new Error('The Dart debugger is not running');
    const stack = await this.vm.send('getStack', {
      isolateId: this.isolateId,
      limit: STACK_LIMIT,
    });
    this.frames.clear();
    this.nextFrameId = 1;
    const frames = (stack.frames ?? []).map((frame) => this.toStackFrame(frame));
    this.topFrame = stack.frames?.[0] ?? null;
    this.topLocation = this.locationOf(stack.frames?.[0]);
    this.stackDepth = stack.frames?.length ?? 0;
    const start = args.startFrame ?? 0;
    const levels = args.levels ?? 20;
    return { stackFrames: frames.slice(start, start + levels), totalFrames: frames.length };
  }

  /** One VM stack frame as a DAP frame, kept for later scopes/variables. */
  toStackFrame(frame) {
    const id = this.nextFrameId++;
    this.frames.set(id, frame);
    return {
      id,
      name: frame.function?.name ?? '(anonymous)',
      line: frame.location?.line ?? 1,
      column: frame.location?.column ?? 1,
      source: this.sourceOf(frame.location),
    };
  }

  sourceOf(location) {
    const uri = location?.script?.uri;
    if (!uri) return undefined;
    const file = scriptPath(uri);
    return { name: path.basename(file), path: file };
  }

  /** The frame's location in the shape stepOrigin compares against. */
  locationOf(frame) {
    const location = frame?.location;
    if (!location) return null;
    return {
      line: location.line ?? 1,
      column: location.column ?? 1,
      script: location.script?.uri ?? '',
    };
  }

  scopes(args) {
    const frame = this.frames.get(args.frameId);
    if (!frame) throw new Error(`Unknown stack frame ${args.frameId}`);
    return {
      scopes: [
        {
          name: 'Locals',
          variablesReference: this.allocate({ kind: 'frame', frame }),
          expensive: false,
        },
      ],
    };
  }

  async variables(args) {
    const handle = this.handles.get(args.variablesReference);
    if (!handle) return { variables: [] };
    if (handle.kind === 'frame') {
      return { variables: (handle.frame.vars ?? []).map((variable) => this.toVariable(variable.name, variable.value)) };
    }
    const instance = await this.vm.send('getObject', {
      isolateId: this.isolateId,
      objectId: handle.objectId,
    });
    return {
      variables: instanceChildren(instance).map((child) => this.toVariable(child.name, child.value)),
    };
  }

  toVariable(name, ref) {
    return {
      name,
      value: instanceValue(ref),
      type: ref?.class?.name ?? ref?.kind,
      variablesReference: instanceExpandable(ref) ? this.allocate({ kind: 'instance', objectId: ref.id }) : 0,
    };
  }

  allocate(handle) {
    const reference = this.nextHandle++;
    this.handles.set(reference, handle);
    return reference;
  }

  async evaluate(args) {
    if (!this.vm || !this.isolateId) throw new Error('The Dart debugger is not running');
    let result;
    try {
      result = await this.evaluateExpression(this.frames.get(args.frameId), args.expression ?? '');
    } catch (error) {
      return evaluationError(errorMessage(error));
    }
    if (result.type === '@Error') return evaluationError(result.message);
    return this.evaluationResult(result.result ?? result);
  }

  /** evaluateInFrame when the dock asks from a frame, otherwise the root scope. */
  evaluateExpression(frame, expression) {
    if (frame) {
      return this.vm.send('evaluateInFrame', {
        isolateId: this.isolateId,
        frameIndex: frame.index,
        expression,
      });
    }
    return this.vm.send('evaluate', {
      isolateId: this.isolateId,
      targetId: this.isolateId,
      expression,
    });
  }

  evaluationResult(value) {
    return {
      result: instanceValue(value),
      type: value?.class?.name ?? value?.kind,
      variablesReference: instanceExpandable(value)
        ? this.allocate({ kind: 'instance', objectId: value.id })
        : 0,
    };
  }

  /* ------------------------------- resuming ------------------------------- */

  async resume(step) {
    if (!this.vm || !this.isolateId) throw new Error('The Dart debugger is not running');
    if (!this.paused) throw new Error('The Dart program is already running');
    this.paused = false;
    this.lastStep = step ?? null;
    this.stepRepeats = 0;
    this.stepOrigin = step ? this.topLocation : null;
    this.stepOriginFrame = step ? this.frameIdentity(this.topFrame) : null;
    this.stepOriginDepth = step ? this.stackDepth : 0;
    await this.vm.send('resume', { isolateId: this.isolateId, step });
    return {};
  }
}

function breakpointKey(file, breakpoint) {
  return `${file}:${breakpoint.line}`;
}

/* ------------------------------ DAP reader ------------------------------- */

readRequests(new DebugSession());
