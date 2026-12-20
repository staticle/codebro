#!/usr/bin/env node
/**
 * codebro's Racket DAP adapter.
 *
 * Runs on the guest's node and speaks the Debug Adapter Protocol on
 * stdin/stdout. Racket has no DAP server, so the adapter instruments the
 * program with racket-instrument.rkt, starts the instrumented file with
 * `racket`, and talks to the runtime prelude (racket-runtime.rkt) over a
 * loopback TCP socket. The control socket carries hit points, resume commands
 * and evaluations; the debuggee's stdout/stderr stay free for program output,
 * which the adapter forwards as DAP output events.
 *
 * Only the DAP surface the codebro debug dock uses is implemented.
 */
'use strict';

const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const {
  DapSession,
  debugCapabilities,
  emitEvent,
  errorMessage,
  launchTarget,
  readRequests,
  requestedBreakpoints,
} = require('./dap-transport.cjs');

const THREAD_ID = 1;
const DEBUG_DIR = '/work/.codebro';
const INSTRUMENTER = `${DEBUG_DIR}/racket-instrument.rkt`;
const EVALUATE_TIMEOUT_MS = 15_000;
const SERVER_TIMEOUT_MS = 10_000;
const INSTRUMENT_TIMEOUT_MS = 60_000;
const READY_TIMEOUT_MS = 30_000;

/** Adapter diagnostics go to stderr, which the client shows in the console. */
function log(message) {
  process.stderr.write(`[racket] ${message}\n`);
}

/** Rejects when `promise` has not settled within `timeoutMs`. */
function withTimeout(promise, timeoutMs, message) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

class RacketSession extends DapSession {
  constructor() {
    super();
    this.child = null;
    this.server = null;
    this.control = null;
    this.controlBuffer = '';
    this.port = 0;
    this.program = '';
    this.started = false;
    this.sentStart = false;
    this.controlReady = false;
    this.readyResolve = null;
    this.readyReject = null;
    this.hitCount = 0;
    this.paused = false;
    this.terminated = false;
    this.frames = [];
    this.breakpoints = new Map();
    this.step = null;
    this.pendingEvaluates = new Map();
    this.nextEvaluateId = 1;
  }

  initialize() {
    return debugCapabilities();
  }

  async launch(args) {
    const { program, cwd } = launchTarget(args);
    this.program = program;
    log(`launching ${program}`);
    // Tell the client it may configure the session while the adapter starts.
    // If startup then fails, the launch request rejects and the client shows
    // the error instead of waiting for an `initialized` event that never comes.
    emitEvent('initialized', {});
    try {
      await this.startServer();
      log(`control server listening on 127.0.0.1:${this.port}`);
      const instrumented = await this.instrument(program);
      log(`instrumented to ${instrumented}`);
      this.startDebuggee(instrumented, cwd);
      await withTimeout(
        this.waitForReady(),
        READY_TIMEOUT_MS,
        'The Racket runtime did not connect to the debugger',
      );
      log('runtime connected');
      this.maybeStart();
      return {};
    } catch (error) {
      log(`launch failed: ${errorMessage(error)}`);
      this.teardown();
      throw error;
    }
  }

  /** Starts the instrumented program and forwards its output. */
  startDebuggee(instrumented, cwd) {
    const child = spawn('racket', [instrumented], {
      cwd,
      env: { ...process.env, CODEBRO_RACKET_PORT: String(this.port) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    this.child = child;
    child.stdout.on('data', (chunk) =>
      emitEvent('output', { category: 'stdout', output: chunk.toString() }),
    );
    child.stderr.on('data', (chunk) =>
      emitEvent('output', { category: 'stderr', output: chunk.toString() }),
    );
    child.on('error', (error) => {
      log(`debuggee failed to start: ${errorMessage(error)}`);
      emitEvent('output', { category: 'stderr', output: `${errorMessage(error)}\n` });
      this.finish();
    });
    child.on('close', (code, signal) => {
      log(`debuggee exited (code ${code}, signal ${signal ?? 'none'})`);
      this.finish();
    });
  }

  /** Resolves once the runtime prelude has connected and sent `ready`. */
  waitForReady() {
    if (this.controlReady) return Promise.resolve();
    return new Promise((resolve, reject) => {
      this.readyResolve = resolve;
      this.readyReject = reject;
    });
  }

  configurationDone() {
    this.started = true;
    this.maybeStart();
    return {};
  }

  /** Releases the debuggee exactly once, after the session is configured. */
  maybeStart() {
    if (!this.started || !this.control || this.sentStart) return;
    this.sentStart = true;
    log('sending start');
    this.sendControl({ command: 'start' });
  }

  setBreakpoints(args) {
    const { file, breakpoints } = requestedBreakpoints(args);
    const lines = breakpoints.map((breakpoint) => breakpoint.line);
    this.breakpoints.set(file, new Set(lines));
    return {
      breakpoints: breakpoints.map((breakpoint) => ({
        verified: true,
        line: breakpoint.line,
        source: { path: file },
      })),
    };
  }

  stackTrace() {
    const stackFrames = this.frames.map((frame, index) => ({
      id: index + 1,
      name: frame.name ?? `frame ${index}`,
      source: { path: this.program, name: path.basename(this.program) },
      line: frame.line ?? 1,
      column: 1,
    }));
    return { stackFrames, totalFrames: stackFrames.length };
  }

  scopes(args) {
    const frameId = args.frameId ?? 1;
    return {
      scopes: [{ name: 'Locals', variablesReference: frameId, expensive: false }],
    };
  }

  variables(args) {
    const index = Math.max(0, (args.variablesReference ?? 1) - 1);
    const locals = this.frames[index]?.locals ?? {};
    return {
      variables: Object.entries(locals).map(([name, value]) => ({
        name,
        value: String(value),
        variablesReference: 0,
      })),
    };
  }

  async evaluate(args) {
    if (!this.paused || !this.control) {
      throw new Error('The Racket program is not paused');
    }
    const id = this.nextEvaluateId;
    this.nextEvaluateId += 1;
    const value = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingEvaluates.delete(id);
        reject(new Error('Evaluating the expression timed out'));
      }, EVALUATE_TIMEOUT_MS);
      this.pendingEvaluates.set(id, { resolve, reject, timer });
      this.sendControl({ command: 'evaluate', id, expression: args.expression ?? '' });
    });
    return { result: value, variablesReference: 0 };
  }

  continue() {
    return this.resume({ command: 'continue' }, null);
  }

  next() {
    return this.resume({ command: 'next' }, 'next');
  }

  stepIn() {
    return this.resume({ command: 'stepIn' }, 'stepIn');
  }

  stepOut() {
    return this.resume({ command: 'stepOut' }, 'stepOut');
  }

  resume(message, mode) {
    if (!this.paused) throw new Error('The Racket program is already running');
    const top = this.frames[0];
    this.step = mode
      ? { mode, depth: Math.max(0, this.frames.length - 1), line: top?.line ?? 0 }
      : null;
    this.paused = false;
    this.sendControl(message);
    return message.command === 'continue' ? { allThreadsContinued: true } : {};
  }

  disconnect() {
    this.terminated = true;
    this.readyReject?.(new Error('Debugger disconnected'));
    this.failPendingEvaluates('Debugger disconnected');
    this.teardown();
    return {};
  }

  /** Stops the debuggee and the control server. */
  teardown() {
    this.readyResolve = null;
    this.readyReject = null;
    this.closeControl();
    if (this.child && this.child.exitCode === null) this.child.kill();
    this.child = null;
  }

  /** Rejects every evaluation still waiting for the runtime. */
  failPendingEvaluates(message) {
    for (const pending of this.pendingEvaluates.values()) {
      clearTimeout(pending.timer);
      pending.reject(new Error(message));
    }
    this.pendingEvaluates.clear();
  }

  /* ------------------------------ transport ------------------------------ */

  startServer() {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        this.closeControl();
        reject(new Error('Timed out starting the Racket control server'));
      }, SERVER_TIMEOUT_MS);
      this.server = net.createServer((socket) => {
        this.control = socket;
        socket.setEncoding('utf8');
        socket.on('data', (chunk) => this.onControlData(chunk));
        socket.on('error', () => undefined);
      });
      this.server.on('error', (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      });
      this.server.listen(0, '127.0.0.1', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.port = this.server.address().port;
        resolve();
      });
    });
  }

  onControlData(chunk) {
    this.controlBuffer += chunk;
    let newline = this.controlBuffer.indexOf('\n');
    while (newline >= 0) {
      const line = this.controlBuffer.slice(0, newline);
      this.controlBuffer = this.controlBuffer.slice(newline + 1);
      if (line.trim().length > 0) this.onControlMessage(line);
      newline = this.controlBuffer.indexOf('\n');
    }
  }

  onControlMessage(line) {
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      return;
    }
    if (message.type === 'ready') {
      this.controlReady = true;
      log('runtime ready');
      this.readyResolve?.();
      this.readyResolve = null;
      this.readyReject = null;
      this.maybeStart();
      return;
    }
    if (message.type === 'hit') {
      this.onHit(message);
      return;
    }
    if (message.type === 'evaluateResult') {
      const pending = this.pendingEvaluates.get(message.id);
      if (!pending) return;
      this.pendingEvaluates.delete(message.id);
      clearTimeout(pending.timer);
      log(`evaluate result ${JSON.stringify(message.value)}`);
      pending.resolve(String(message.value ?? ''));
    }
  }

  sendControl(message) {
    if (!this.control) return;
    if (message.command !== 'continue' && message.command !== 'evaluate') {
      log(`command ${message.command}`);
    }
    this.control.write(`${JSON.stringify(message)}\n`);
  }

  onHit(message) {
    this.frames = Array.isArray(message.frames) ? message.frames : [];
    const top = this.frames[0];
    const depth = Math.max(0, this.frames.length - 1);
    const line = top?.line ?? 0;
    this.hitCount += 1;
    if (this.hitCount <= 20) {
      log(
        `hit ${this.hitCount} line ${line} depth ${depth} ` +
          `frames ${this.frames.map((frame) => frame.name).join('>')}`,
      );
    }
    if (!this.shouldPause(depth, line)) {
      this.sendControl({ command: 'continue' });
      return;
    }
    this.paused = true;
    const reason = this.step ? 'step' : 'breakpoint';
    this.step = null;
    emitEvent('stopped', { reason, threadId: THREAD_ID, allThreadsStopped: true });
  }

  shouldPause(depth, line) {
    const lines = this.breakpoints.get(this.program);
    if (lines && lines.has(line)) return true;
    const step = this.step;
    if (!step) return false;
    if (step.mode === 'next') {
      return depth < step.depth || (depth === step.depth && line !== step.line);
    }
    if (step.mode === 'stepIn') {
      return depth > step.depth || (depth <= step.depth && line !== step.line);
    }
    if (step.mode === 'stepOut') {
      return depth < step.depth;
    }
    return false;
  }

  /* ---------------------------- instrumentation -------------------------- */

  instrument(program) {
    const name = path.basename(program).replace(/\.[^.]+$/, '');
    const target = `${DEBUG_DIR}/${name}.debug.rkt`;
    return new Promise((resolve, reject) => {
      const child = spawn('racket', [INSTRUMENTER, program, target], {
        cwd: '/work',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '';
      let stderr = '';
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        child.kill();
        reject(
          new Error(
            `Timed out instrumenting ${program} after ${INSTRUMENT_TIMEOUT_MS / 1000}s`,
          ),
        );
      }, INSTRUMENT_TIMEOUT_MS);
      const finish = (error, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(value);
      };
      child.stdout.on('data', (chunk) => {
        stdout += chunk.toString();
      });
      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
      });
      child.on('error', (error) => finish(error));
      child.on('close', (code) => {
        if (code === 0) {
          finish(null, target);
          return;
        }
        const detail = [stdout.trim(), stderr.trim()].filter(Boolean).join('\n');
        finish(
          new Error(
            `Instrumenting ${program} failed (exit ${code})${detail ? `: ${detail}` : ''}`,
          ),
        );
      });
    });
  }

  finish() {
    if (this.terminated) return;
    this.terminated = true;
    this.paused = false;
    this.readyReject?.(new Error('The Racket debuggee exited before connecting'));
    this.failPendingEvaluates('The Racket program terminated');
    this.teardown();
    emitEvent('terminated', {});
  }

  closeControl() {
    if (this.control) {
      this.control.destroy();
      this.control = null;
    }
    if (this.server) {
      if (this.server.listening) this.server.close();
      this.server = null;
    }
  }
}

readRequests(new RacketSession());
