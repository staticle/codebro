#!/usr/bin/env node
/**
 * codebro's JavaScript DAP adapter.
 *
 * Runs on the guest's node and speaks the Debug Adapter Protocol on
 * stdin/stdout. The program being debugged is a child `node --inspect-brk`
 * process; the adapter attaches to its V8 inspector over the WebSocket the
 * inspector prints on startup (the WebSocket client is shared with the other
 * shipped adapters in ws-transport.cjs).
 *
 * Only the DAP surface the codebro debug dock uses is implemented.
 */
'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath, pathToFileURL } = require('node:url');
const { DapSession, emitEvent, errorMessage, readRequests } = require('./dap-transport.cjs');
const { connectWebSocket } = require('./ws-transport.cjs');

const THREAD_ID = 1;
/** How long a breakpoint request waits for V8 to report its script. */
const SCRIPT_WAIT_MS = 2_000;

/* ---------------------------- value formatting ---------------------------- */

function describeValue(remote) {
  if (!remote) return 'undefined';
  if (remote.type === 'string') return JSON.stringify(remote.value ?? '');
  if (remote.unserializableValue !== undefined) return remote.unserializableValue;
  if (remote.value !== undefined) return String(remote.value);
  if (remote.description !== undefined) return remote.description;
  return remote.type ?? 'undefined';
}

function typeName(remote) {
  if (!remote) return undefined;
  if (remote.type === 'object' && remote.className) return remote.className;
  return remote.type;
}

function describeException(details) {
  const exception = details && details.exception;
  if (exception && exception.description) return exception.description;
  if (exception) return describeValue(exception);
  return (details && details.text) || 'Evaluation failed';
}

/* --------------------------- Chrome DevTools ----------------------------- */

/** CDP client over the inspector WebSocket. */
class CdpConnection {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    socket.onmessage = (text) => this.receive(text);
    socket.onclose = () => this.failPending(new Error('The inspector connection closed'));
  }

  send(method, params = {}) {
    if (this.socket.closed) return Promise.reject(new Error('The inspector is not connected'));
    const id = this.nextId;
    this.nextId += 1;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      try {
        this.socket.send(JSON.stringify({ id, method, params }));
      } catch (error) {
        this.pending.delete(id);
        reject(error);
      }
    });
  }

  on(method, listener) {
    const listeners = this.listeners.get(method) ?? [];
    listeners.push(listener);
    this.listeners.set(method, listeners);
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
    for (const listener of this.listeners.get(message.method) ?? []) {
      listener(message.params ?? {});
    }
  }

  receiveResponse(message) {
    const pending = this.pending.get(message.id);
    if (!pending) return;
    this.pending.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message ?? `${pending.method} failed`));
    else pending.resolve(message.result ?? {});
  }

  failPending(error) {
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }
}

/* ------------------------------ source maps ------------------------------ */

const BASE64_VLQ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decodes one base64 VLQ segment into its signed values. */
function decodeVlq(text) {
  const values = [];
  let value = 0;
  let shift = 0;
  for (const char of text) {
    const digit = BASE64_VLQ.indexOf(char);
    if (digit < 0) throw new Error(`Invalid source map digit: ${char}`);
    value += (digit & 0x1f) << shift;
    if (digit & 0x20) {
      shift += 5;
      continue;
    }
    values.push(value & 1 ? -(value >>> 1) : value >>> 1);
    value = 0;
    shift = 0;
  }
  return values;
}

/** Flattens a source map's `mappings` string into decoded segments. */
function parseMappings(mappings) {
  const segments = [];
  let source = 0;
  let originalLine = 0;
  let originalColumn = 0;
  const lines = mappings.split(';');
  for (let generatedLine = 0; generatedLine < lines.length; generatedLine += 1) {
    let generatedColumn = 0;
    for (const text of lines[generatedLine].split(',')) {
      if (!text) continue;
      const fields = decodeVlq(text);
      generatedColumn += fields[0];
      if (fields.length < 4) continue;
      source += fields[1];
      originalLine += fields[2];
      originalColumn += fields[3];
      segments.push({ generatedLine, generatedColumn, source, originalLine, originalColumn });
    }
  }
  return segments;
}

/** Reads the source map a script points at, inline or next to the script. */
function readSourceMap(sourceMapURL, scriptURL) {
  if (sourceMapURL.startsWith('data:')) {
    const comma = sourceMapURL.indexOf(',');
    const meta = sourceMapURL.slice(0, comma);
    const payload = sourceMapURL.slice(comma + 1);
    if (meta.includes(';base64')) return Buffer.from(payload, 'base64').toString('utf8');
    return decodeURIComponent(payload);
  }
  if (sourceMapURL.startsWith('file://')) return fs.readFileSync(fileURLToPath(sourceMapURL), 'utf8');
  const base = scriptURL.startsWith('file://') ? path.dirname(fileURLToPath(scriptURL)) : '/work';
  return fs.readFileSync(path.resolve(base, sourceMapURL), 'utf8');
}

/**
 * Parses a script's source map once, resolving its sources to guest paths.
 * Returns null for scripts without a usable map.
 */
function loadSourceMap(script) {
  if (script.map !== undefined) return script.map;
  script.map = null;
  if (!script.sourceMapURL || !script.url) return null;
  try {
    const map = JSON.parse(readSourceMap(script.sourceMapURL, script.url));
    const base = script.url.startsWith('file://')
      ? path.dirname(fileURLToPath(script.url))
      : '/work';
    const sources = (map.sources ?? []).map((source) => {
      if (source.startsWith('file://')) return fileURLToPath(source);
      const relative = map.sourceRoot ? path.join(map.sourceRoot, source) : source;
      return path.resolve(base, relative);
    });
    script.map = { sources, segments: parseMappings(map.mappings ?? '') };
  } catch {
    // An unreadable map leaves the script unmapped.
  }
  return script.map;
}

/** First generated position for an original line, or null if none maps. */
function generatedPosition(map, sourcePath, line) {
  let best = null;
  for (const segment of map.segments) {
    if (segment.originalLine !== line - 1) continue;
    if (map.sources[segment.source] !== sourcePath) continue;
    if (
      !best ||
      segment.generatedLine < best.generatedLine ||
      (segment.generatedLine === best.generatedLine && segment.generatedColumn < best.generatedColumn)
    ) {
      best = segment;
    }
  }
  return best && { line: best.generatedLine + 1, column: best.generatedColumn + 1 };
}

/** Original position for a generated location, or null if unmapped. */
function originalPosition(map, line, column) {
  let best = null;
  for (const segment of map.segments) {
    if (segment.generatedLine !== line - 1) continue;
    if (segment.generatedColumn > column - 1) continue;
    if (!best || segment.generatedColumn > best.generatedColumn) best = segment;
  }
  if (!best) return null;
  return {
    source: map.sources[best.source],
    line: best.originalLine + 1,
    column: best.originalColumn + 1,
  };
}

/* ------------------------------- DAP session ------------------------------ */

/** Maps DAP variablesReference numbers to inspector object ids. */
class Handles {
  constructor() {
    this.items = new Map();
    this.next = 1;
  }

  add(objectId) {
    if (!objectId) return 0;
    const reference = this.next;
    this.next += 1;
    this.items.set(reference, objectId);
    return reference;
  }

  get(reference) {
    return this.items.get(reference);
  }

  clear() {
    this.items.clear();
  }
}

function scopeName(scope) {
  switch (scope.type) {
    case 'local':
      return 'Local';
    case 'closure':
      return scope.name ? `Closure (${scope.name})` : 'Closure';
    case 'block':
      return 'Block';
    case 'catch':
      return 'Catch';
    case 'script':
      return 'Script';
    case 'module':
      return 'Module';
    case 'with':
      return 'With';
    case 'eval':
      return 'Eval';
    default:
      return scope.type || 'Scope';
  }
}

function sourceFor(url) {
  if (!url) return undefined;
  let filePath = url;
  if (url.startsWith('file://')) {
    try {
      filePath = fileURLToPath(url);
    } catch {
      filePath = url;
    }
  }
  return { name: path.basename(filePath), path: filePath };
}

function toFileUrl(file) {
  if (!file) return '';
  if (file.startsWith('file://')) return file;
  return pathToFileURL(file).href;
}

function stopReason(params) {
  if (params.reason === 'Break on start') return 'entry';
  if (params.reason === 'exception' || params.reason === 'promiseRejection') return 'exception';
  if (params.reason === 'debugCommand') return 'breakpoint';
  if (params.hitBreakpoints && params.hitBreakpoints.length > 0) return 'breakpoint';
  return 'step';
}

function conditionFor(breakpoint) {
  const conditions = [];
  if (breakpoint.condition) conditions.push(`(${breakpoint.condition})`);
  if (breakpoint.logMessage) {
    conditions.push(`(console.log(${JSON.stringify(breakpoint.logMessage)}), false)`);
  }
  return conditions.length > 0 ? conditions.join(' && ') : undefined;
}

/** One debug session: DAP requests in, inspector traffic and events out. */
class DebugSession extends DapSession {
  constructor() {
    super();
    this.handles = new Handles();
    this.frames = new Map();
    this.nextFrameId = 1;
    this.breakpoints = new Map();
    this.scripts = new Map();
    this.scriptsById = new Map();
    this.scriptWaiters = [];
    this.cdp = null;
    this.child = null;
    this.inspectorUrl = null;
    this.stderrBuffer = '';
    this.launchRequest = null;
    this.stopOnEntry = false;
    this.startupPause = false;
    this.pauseRequested = false;
    this.terminated = false;
  }

  threads() {
    return { threads: [{ id: THREAD_ID, name: 'main' }] };
  }

  continue() {
    return this.resume('Debugger.resume');
  }

  next() {
    return this.resume('Debugger.stepOver');
  }

  stepIn() {
    return this.resume('Debugger.stepInto');
  }

  stepOut() {
    return this.resume('Debugger.stepOut');
  }

  /* ------------------------------ lifecycle ------------------------------ */

  initialize() {
    return {
      supportsConfigurationDoneRequest: true,
      supportsConditionalBreakpoints: true,
      supportsEvaluateForHovers: true,
      supportsTerminateRequest: true,
      supportTerminateDebuggee: true,
      supportsDelayedStackTraceLoading: false,
      exceptionBreakpointFilters: [],
    };
  }

  launch(args) {
    this.stopOnEntry = Boolean(args.stopOnEntry);
    return new Promise((resolve, reject) => {
      this.launchRequest = { resolve, reject };
      this.startDebuggee(args).then(
        () => emitEvent('initialized', {}),
        (error) => {
          this.launchRequest = null;
          reject(error);
        },
      );
    });
  }

  async configurationDone() {
    if (this.cdp) {
      this.startupPause = true;
      await this.cdp.send('Runtime.runIfWaitingForDebugger');
    }
    this.launchRequest?.resolve();
    this.launchRequest = null;
    return {};
  }

  async startDebuggee(args) {
    const program = args.program;
    if (!program) throw new Error('launch is missing a program');
    const cwd = args.cwd || '/work';
    this.registerProgram(toFileUrl(program));
    const child = spawn(process.execPath, ['--inspect-brk=127.0.0.1:0', program], {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    this.child = child;
    child.on('error', (error) => this.onChildError(error));
    child.on('exit', (code, signal) => this.onChildExit(code, signal));
    child.stdout.on('data', (chunk) => emitEvent('output', { category: 'stdout', output: chunk.toString() }));
    this.inspectorUrl = await this.waitForInspector(child.stderr);
    await this.connectInspector();
  }

  onChildError(error) {
    if (this.terminated) return;
    this.terminated = true;
    emitEvent('output', { category: 'stderr', output: `${error.message}\n` });
    emitEvent('terminated', {});
  }

  waitForInspector(stderr) {
    return new Promise((resolve, reject) => {
      this.inspectorResolve = resolve;
      stderr.on('data', (chunk) => {
        this.consumeStderr(chunk.toString());
      });
      this.child.on('exit', () => {
        if (!this.inspectorUrl) reject(new Error('node exited before the inspector started'));
      });
    });
  }

  consumeStderr(text) {
    this.stderrBuffer += text;
    const lines = this.stderrBuffer.split('\n');
    this.stderrBuffer = lines.pop() ?? '';
    for (const raw of lines) this.consumeStderrLine(raw.replace(/\r$/, ''));
  }

  consumeStderrLine(line) {
    const listening = /^Debugger listening on (ws:\/\/\S+)/.exec(line);
    if (listening) {
      this.inspectorUrl = listening[1];
      this.inspectorResolve?.(this.inspectorUrl);
      return;
    }
    if (line.startsWith('For help, see:')) return;
    if (line.startsWith('Debugger attached.')) return;
    if (line.startsWith('Waiting for the debugger to disconnect')) return;
    if (line.length > 0) emitEvent('output', { category: 'stderr', output: `${line}\n` });
  }

  async connectInspector() {
    const socket = await connectWebSocket(this.inspectorUrl);
    const cdp = new CdpConnection(socket);
    this.cdp = cdp;
    cdp.on('Debugger.scriptParsed', (params) => this.onScriptParsed(params));
    cdp.on('Debugger.paused', (params) => this.onPaused(params));
    cdp.on('Debugger.resumed', () => this.onResumed());
    cdp.on('Runtime.executionContextDestroyed', () => socket.close());
    await cdp.send('Runtime.enable');
    await cdp.send('Debugger.enable');
    await cdp.send('NodeRuntime.notifyWhenWaitingForDisconnect', { enabled: true }).catch(() => {});
    cdp.on('NodeRuntime.waitingForDisconnect', () => socket.close());
  }

  /* ----------------------------- scripts and maps ---------------------------- */

  /**
   * Registers the debuggee's main script before V8 reports it. The source map
   * sits next to the program on disk, so breakpoints can already be translated
   * while the process is paused at entry and no script has been parsed yet.
   */
  registerProgram(url) {
    if (!url.startsWith('file://')) return;
    try {
      const source = fs.readFileSync(fileURLToPath(url), 'utf8');
      const sourceMapURL = [...source.matchAll(/\/\/# sourceMappingURL=(\S+)/g)].at(-1)?.[1];
      if (!sourceMapURL) return;
      this.scripts.set(url, { url, scriptId: undefined, sourceMapURL, map: undefined });
    } catch {
      // An unreadable program falls back to breakpoints on the source path.
    }
  }

  onScriptParsed(params) {
    if (!params.url) return;
    const existing = this.scripts.get(params.url);
    const script = {
      url: params.url,
      scriptId: params.scriptId,
      sourceMapURL: params.sourceMapURL ?? existing?.sourceMapURL,
      map: existing?.map,
    };
    this.scripts.set(params.url, script);
    this.scriptsById.set(params.scriptId, script);
    const waiters = this.scriptWaiters;
    this.scriptWaiters = [];
    for (const wake of waiters) wake();
  }

  /** The loaded script for a source path, directly or through its source map. */
  findScript(sourcePath) {
    const direct = this.scripts.get(toFileUrl(sourcePath));
    if (direct) return { script: direct, mapped: false };
    for (const script of this.scripts.values()) {
      const map = loadSourceMap(script);
      if (map && map.sources.includes(sourcePath)) return { script, mapped: true };
    }
    return null;
  }

  /** Waits briefly for V8 to report the script that owns a source path. */
  async waitForScript(sourcePath) {
    const deadline = Date.now() + SCRIPT_WAIT_MS;
    for (;;) {
      const found = this.findScript(sourcePath);
      if (found) return found;
      const remaining = deadline - Date.now();
      if (remaining <= 0) return null;
      await new Promise((resolve) => {
        const finish = () => {
          clearTimeout(timer);
          this.scriptWaiters = this.scriptWaiters.filter((entry) => entry !== finish);
          resolve();
        };
        const timer = setTimeout(finish, remaining);
        this.scriptWaiters.push(finish);
      });
    }
  }

  /** Maps a call frame location back to its original source when possible. */
  originalLocation(frame) {
    const line = frame.location.lineNumber + 1;
    const column = frame.location.columnNumber + 1;
    const script = this.scriptsById.get(frame.location.scriptId);
    const map = script ? loadSourceMap(script) : null;
    const original = map ? originalPosition(map, line, column) : null;
    if (!original) return { line, column, source: sourceFor(frame.url) };
    return { line: original.line, column: original.column, source: sourceFor(original.source) };
  }

  onPaused(params) {
    if (this.startupPause) {
      this.startupPause = false;
      if (!this.stopOnEntry) {
        this.cdp.send('Debugger.resume').catch(() => {});
        return;
      }
    }
    this.recordPause(params);
    emitEvent('stopped', {
      reason: this.pauseRequested ? 'pause' : stopReason(params),
      threadId: THREAD_ID,
      allThreadsStopped: true,
    });
    this.pauseRequested = false;
  }

  recordPause(params) {
    this.handles.clear();
    this.frames.clear();
    for (const frame of params.callFrames ?? []) {
      this.frames.set(this.nextFrameId, frame);
      this.nextFrameId += 1;
    }
  }

  onResumed() {
    this.frames.clear();
    this.handles.clear();
    emitEvent('continued', { threadId: THREAD_ID, allThreadsContinued: true });
  }

  onChildExit(code, signal) {
    this.flushStderr();
    this.cdp?.socket.close();
    if (this.terminated) return;
    this.terminated = true;
    if (code !== null && code !== 0) {
      emitEvent('output', { category: 'stderr', output: `[node exited with code ${code}]\n` });
    } else if (signal) {
      emitEvent('output', { category: 'stderr', output: `[node was killed by ${signal}]\n` });
    }
    emitEvent('terminated', {});
  }

  flushStderr() {
    if (this.stderrBuffer.length === 0) return;
    this.consumeStderrLine(this.stderrBuffer);
    this.stderrBuffer = '';
  }

  async disconnect() {
    this.terminated = true;
    this.cdp?.socket.close();
    if (this.child && this.child.exitCode === null) this.child.kill('SIGKILL');
    return {};
  }

  /* ------------------------------- requests ------------------------------ */

  stackTrace() {
    const stackFrames = [...this.frames.entries()].map(([id, frame]) => {
      const location = this.originalLocation(frame);
      return {
        id,
        name: frame.functionName || '(anonymous)',
        line: location.line,
        column: location.column,
        source: location.source,
      };
    });
    return { stackFrames, totalFrames: stackFrames.length };
  }

  scopes(args) {
    const frame = this.frames.get(args.frameId);
    if (!frame) throw new Error(`Unknown stack frame ${args.frameId}`);
    const local = [];
    const others = [];
    for (const scope of frame.scopeChain ?? []) {
      if (scope.type === 'global') continue;
      const entry = {
        name: scopeName(scope),
        variablesReference: this.handles.add(scope.object.objectId),
        expensive: false,
      };
      (scope.type === 'local' ? local : others).push(entry);
    }
    if (frame.this?.objectId && frame.this.className !== 'global') {
      others.push({
        name: 'this',
        variablesReference: this.handles.add(frame.this.objectId),
        expensive: false,
      });
    }
    return { scopes: [...local, ...others] };
  }

  async variables(args) {
    const objectId = this.handles.get(args.variablesReference);
    if (!objectId) return { variables: [] };
    const response = await this.cdp.send('Runtime.getProperties', {
      objectId,
      ownProperties: true,
    });
    return { variables: this.toVariables(response.result ?? []) };
  }

  toVariables(properties) {
    const variables = [];
    for (const property of properties) {
      if (property.value && property.enumerable !== false) {
        variables.push({
          name: property.name,
          value: describeValue(property.value),
          type: typeName(property.value),
          variablesReference: this.handles.add(property.value.objectId),
        });
      } else if (!property.value && property.get) {
        variables.push({ name: property.name, value: '(getter)', type: 'getter', variablesReference: 0 });
      }
    }
    return variables;
  }

  async evaluate(args) {
    const frame = this.frames.get(args.frameId);
    const params = {
      expression: args.expression,
      includeCommandLineAPI: true,
      generatePreview: true,
      objectGroup: 'codebro',
    };
    const response = frame
      ? await this.cdp.send('Debugger.evaluateOnCallFrame', { ...params, callFrameId: frame.callFrameId })
      : await this.cdp.send('Runtime.evaluate', params);
    if (response.exceptionDetails) {
      return { result: describeException(response.exceptionDetails), type: 'error', variablesReference: 0 };
    }
    const result = response.result ?? {};
    return {
      result: describeValue(result),
      type: typeName(result),
      variablesReference: this.handles.add(result.objectId),
    };
  }

  async resume(method) {
    await this.cdp.send(method);
    return {};
  }

  async pause() {
    this.pauseRequested = true;
    await this.cdp.send('Debugger.pause');
    return {};
  }

  async setBreakpoints(args) {
    if (!this.cdp) throw new Error('The debug session is not running');
    const sourcePath = args.source?.path ?? '';
    await this.removeBreakpoints(sourcePath);
    const target = await this.waitForScript(sourcePath);
    const map = target?.mapped ? loadSourceMap(target.script) : null;
    const ids = [];
    const breakpoints = [];
    for (const requested of args.breakpoints ?? []) {
      const result = await this.setBreakpoint(target, map, sourcePath, requested);
      if (result.id) ids.push(result.id);
      breakpoints.push(result.breakpoint);
    }
    this.breakpoints.set(sourcePath, ids);
    return { breakpoints };
  }

  /** Sets one DAP breakpoint, translating its line through a source map. */
  async setBreakpoint(target, map, sourcePath, requested) {
    const mapped = map && generatedPosition(map, sourcePath, requested.line);
    if (map && !mapped) {
      return {
        breakpoint: {
          verified: false,
          line: requested.line,
          message: `No generated code maps to line ${requested.line}`,
          source: { path: sourcePath },
        },
      };
    }
    try {
      const response = await this.cdp.send('Debugger.setBreakpointByUrl', {
        lineNumber: Math.max(0, (mapped ? mapped.line : requested.line) - 1),
        url: toFileUrl(target ? target.script.url : sourcePath),
        condition: conditionFor(requested),
      });
      return {
        id: response.breakpointId,
        breakpoint: {
          verified: true,
          line: requested.line,
          id: response.breakpointId,
          source: { path: sourcePath },
        },
      };
    } catch (error) {
      return {
        breakpoint: {
          verified: false,
          line: requested.line,
          message: errorMessage(error),
          source: { path: sourcePath },
        },
      };
    }
  }

  async removeBreakpoints(sourcePath) {
    for (const breakpointId of this.breakpoints.get(sourcePath) ?? []) {
      await this.cdp.send('Debugger.removeBreakpoint', { breakpointId }).catch(() => {});
    }
    this.breakpoints.delete(sourcePath);
  }
}

/* ------------------------------ DAP reader ------------------------------- */

readRequests(new DebugSession());
