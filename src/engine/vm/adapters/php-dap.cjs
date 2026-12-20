#!/usr/bin/env node
/**
 * codebro's PHP DAP adapter.
 *
 * Runs on the guest's node and speaks the Debug Adapter Protocol on
 * stdin/stdout. PHP's debugger is Xdebug, which speaks DBGp over a TCP socket
 * instead of DAP: the adapter listens on a loopback port, starts `php` with
 * Xdebug pointed at it, and translates the DAP requests the codebro debug dock
 * uses into DBGp commands.
 *
 * Xdebug's DBGp wire format is asymmetric: messages from Xdebug are framed
 * with a byte count and XML, while commands sent to Xdebug are plain
 * null-terminated text lines such as `breakpoint_set -i 4 -t line ...`.
 *
 * Only the DAP surface the debug dock uses is implemented.
 */
'use strict';

const { spawn } = require('node:child_process');
const net = require('node:net');
const { pathToFileURL, fileURLToPath } = require('node:url');
const { DapSession, debugCapabilities, emitEvent, errorMessage, launchTarget, readRequests, requestedBreakpoints } = require('./dap-transport.cjs');

const THREAD_ID = 1;
/** First reference number reserved for scope handles. */
const SCOPE_BASE = 1_000_000;
/** Contexts per stack frame reserved under SCOPE_BASE. */
const CONTEXTS_PER_FRAME = 4;
/** Values nested deeper than this are not expanded by Xdebug. */
const MAX_DEPTH = 10;

/* ------------------------------- XML parser ------------------------------ */

const XML_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, body) => {
    if (body[0] === '#') {
      const hex = body[1].toLowerCase() === 'x';
      const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return XML_ENTITIES[body.toLowerCase()] ?? match;
  });
}

function readName(text, start) {
  let end = start;
  while (end < text.length && !/[\s/>=]/.test(text[end])) end += 1;
  return text.slice(start, end);
}

function skipSpace(text, start) {
  let index = start;
  while (index < text.length && /\s/.test(text[index])) index += 1;
  return index;
}

function readAttribute(text, start) {
  const name = readName(text, start);
  let index = skipSpace(text, start + name.length);
  index += 1; // '='
  const quote = text[index];
  index += 1;
  const end = text.indexOf(quote, index);
  return { name, value: decodeEntities(text.slice(index, end)), next: end + 1 };
}

function readAttributes(text, start) {
  const attrs = {};
  let index = start;
  for (;;) {
    index = skipSpace(text, index);
    if (text.startsWith('/>', index)) return { attrs, next: index + 2, selfClosing: true };
    if (text[index] === '>') return { attrs, next: index + 1, selfClosing: false };
    const attribute = readAttribute(text, index);
    attrs[attribute.name] = attribute.value;
    index = attribute.next;
  }
}

/** End index of a marker-delimited section, or the end of the text. */
function afterMarker(text, marker, start, markerLength) {
  const end = text.indexOf(marker, start);
  return end < 0 ? text.length : end + markerLength;
}

/** Handles CDATA and comments inside an element; null when not one of them. */
function readSpecial(text, index, node) {
  if (text.startsWith('<![CDATA[', index)) {
    const end = text.indexOf(']]>', index);
    node.text += text.slice(index + 9, end < 0 ? text.length : end);
    return end < 0 ? text.length : end + 3;
  }
  if (text.startsWith('<!--', index)) {
    return afterMarker(text, '-->', index, 3);
  }
  return null;
}

function readText(text, index, node) {
  const next = text.indexOf('<', index);
  const stop = next < 0 ? text.length : next;
  node.text += decodeEntities(text.slice(index, stop));
  return stop;
}

function readChildren(text, start, node) {
  let index = start;
  for (;;) {
    if (index >= text.length) return index;
    if (text.startsWith('</', index)) {
      const end = text.indexOf('>', index);
      return end < 0 ? text.length : end + 1;
    }
    const special = readSpecial(text, index, node);
    if (special !== null) {
      index = special;
      continue;
    }
    if (text[index] === '<') {
      const child = parseElement(text, index);
      node.children.push(child.node);
      index = child.next;
      continue;
    }
    index = readText(text, index, node);
  }
}

/** Parses one element; returns the node and the index just past its end. */
function parseElement(text, start) {
  const name = readName(text, start + 1);
  const attributes = readAttributes(text, start + 1 + name.length);
  const node = { name, attrs: attributes.attrs, children: [], text: '' };
  if (attributes.selfClosing) return { node, next: attributes.next };
  return { node, next: readChildren(text, attributes.next, node) };
}

/** Skips one declaration, comment or doctype; null when not markup to skip. */
function skipMarkup(text, index) {
  if (text.startsWith('<?', index)) return afterMarker(text, '?>', index, 2);
  if (text.startsWith('<!--', index)) return afterMarker(text, '-->', index, 3);
  if (text.startsWith('<!', index)) return afterMarker(text, '>', index, 1);
  return null;
}

/** Index of the root element, after declarations, comments and doctypes. */
function skipMisc(text) {
  let index = 0;
  for (;;) {
    index = text.indexOf('<', index);
    if (index < 0) return -1;
    const next = skipMarkup(text, index);
    if (next === null) return index;
    index = next;
  }
}

/** Parses a DBGp XML packet, skipping its declaration and leading comments. */
function parseXml(text) {
  const index = skipMisc(text);
  if (index < 0) throw new Error('DBGp packet is not XML');
  return parseElement(text, index).node;
}

function findChild(node, name) {
  return node?.children.find((child) => child.name === name);
}

function findChildren(node, name) {
  return node?.children.filter((child) => child.name === name) ?? [];
}

/* ----------------------------- DBGp values ------------------------------ */

function base64(value) {
  return Buffer.from(value, 'utf8').toString('base64');
}

function quote(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function propertyText(property) {
  if (!property) return '';
  const raw = property.text;
  if (property.attrs.encoding === 'base64') {
    return Buffer.from(raw, 'base64').toString('utf8');
  }
  return raw;
}

const COMPOSITE_VALUES = {
  array: (property) => `array(${property.attrs.numchildren ?? 0})`,
  object: (property) =>
    `${property.attrs.classname ?? 'object'}(${property.attrs.numchildren ?? 0})`,
};

/** Human-readable value for a DBGp property element. */
function propertyValue(property) {
  if (!property) return '';
  const type = property.attrs.type ?? 'unknown';
  if (type === 'uninitialized' || type === 'null') return type;
  const text = propertyText(property);
  if (text.length > 0) return text;
  const composite = COMPOSITE_VALUES[type];
  if (composite) return composite(property);
  if (property.attrs.children === '1') return `${type}(${property.attrs.numchildren ?? 0})`;
  return type;
}

function propertyName(property) {
  const name = property.attrs.name ?? '';
  return /^\d+$/.test(name) ? `[${name}]` : name;
}

function uriToPath(uri, fallback) {
  if (!uri) return fallback;
  if (uri.startsWith('file://')) {
    try {
      return fileURLToPath(uri);
    } catch {
      return decodeURIComponent(uri.replace(/^file:\/\//, ''));
    }
  }
  if (uri.startsWith('dbgp://')) return fallback;
  return uri;
}

/* ---------------------------- DBGp connection ---------------------------- */

/** One Xdebug DBGp socket: text commands out, length-framed XML in. */
class DbgpConnection {
  constructor(socket, handlers) {
    this.socket = socket;
    this.handlers = handlers;
    this.buffer = Buffer.alloc(0);
    this.nextId = 1;
    this.pending = new Map();
    this.closed = false;
    socket.on('data', (chunk) => this.onData(chunk));
    socket.on('close', () => this.onClose());
    socket.on('error', () => this.onClose());
  }

  /** Sends a DBGp text command and resolves with Xdebug's XML response. */
  send(command, args = '') {
    if (this.closed) return Promise.reject(new Error('The PHP debugger connection is closed'));
    const id = this.nextId++;
    const line = `${command} -i ${id}${args}`;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, command });
      this.socket.write(`${line}\0`);
    });
  }

  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    for (;;) {
      const nul = this.buffer.indexOf(0);
      if (nul < 0) return;
      const length = Number(this.buffer.subarray(0, nul).toString());
      if (!Number.isFinite(length)) {
        this.buffer = this.buffer.subarray(nul + 1);
        continue;
      }
      const start = nul + 1;
      if (this.buffer.length < start + length + 1) return;
      const packet = this.buffer.subarray(start, start + length).toString('latin1');
      this.buffer = this.buffer.subarray(start + length + 1);
      this.dispatch(packet);
    }
  }

  dispatch(packet) {
    let node;
    try {
      node = parseXml(packet);
    } catch {
      return;
    }
    if (node.name === 'init') {
      this.handlers.onInit(node);
      return;
    }
    if (node.name === 'stream') {
      this.handlers.onOutput(node);
      return;
    }
    if (node.name !== 'response') return;
    const id = Number(node.attrs.transaction_id);
    const pending = this.pending.get(id);
    if (!pending) return;
    this.pending.delete(id);
    const error = findChild(node, 'error');
    if (error) {
      const message =
        findChild(error, 'message')?.text ||
        `DBGp ${pending.command} failed (code ${error.attrs.code ?? '?'})`;
      pending.reject(new Error(message));
      return;
    }
    pending.resolve(node);
  }

  onClose() {
    if (this.closed) return;
    this.closed = true;
    for (const pending of this.pending.values()) {
      pending.reject(new Error('The PHP debugger connection closed'));
    }
    this.pending.clear();
    this.handlers.onClose();
  }

  close() {
    this.socket.destroy();
    this.onClose();
  }
}

/* ------------------------------ debug session ---------------------------- */

/** One PHP debug session: DAP in, Xdebug and the php process out. */
class DebugSession extends DapSession {
  constructor() {
    super();
    this.server = null;
    this.connection = null;
    this.php = null;
    this.port = 0;
    this.program = '';
    this.cwd = '/work';
    this.breakpoints = new Map();
    this.dbgpBreakpoints = new Map();
    this.breakpointQueue = Promise.resolve();
    this.references = new Map();
    this.nextReference = 1;
    this.paused = false;
    this.lastResumeReason = 'breakpoint';
    this.terminated = false;
    this.detached = false;
  }

  threads() {
    return { threads: [{ id: THREAD_ID, name: 'PHP' }] };
  }

  continue() {
    return this.resume('run', 'breakpoint');
  }

  next() {
    return this.resume('step_over', 'step');
  }

  stepIn() {
    return this.resume('step_into', 'step');
  }

  stepOut() {
    return this.resume('step_out', 'step');
  }

  /* ------------------------------ lifecycle ------------------------------ */

  initialize() {
    return debugCapabilities({ supportsConditionalBreakpoints: true });
  }

  async launch(args) {
    const { program, cwd } = launchTarget(args);
    this.program = program;
    this.cwd = cwd;
    await this.listen();
    emitEvent('initialized', {});
    return {};
  }

  listen() {
    return new Promise((resolve, reject) => {
      const server = net.createServer((socket) => this.onSocket(socket));
      this.server = server;
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => {
        this.port = server.address().port;
        resolve();
      });
    });
  }

  async configurationDone() {
    this.startPhp();
    return {};
  }

  phpArguments() {
    return [
      '-d', 'xdebug.mode=debug',
      '-d', 'xdebug.start_with_request=yes',
      '-d', 'xdebug.client_host=127.0.0.1',
      '-d', `xdebug.client_port=${this.port}`,
      '-d', 'xdebug.connect_timeout_ms=2000',
      '-d', 'xdebug.log_level=0',
      this.program,
    ];
  }

  startPhp() {
    if (this.php) return;
    const php = spawn('php', this.phpArguments(), {
      cwd: this.cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    this.php = php;
    php.stdout.on('data', (chunk) =>
      emitEvent('output', { category: 'stdout', output: chunk.toString() }),
    );
    php.stderr.on('data', (chunk) =>
      emitEvent('output', { category: 'stderr', output: chunk.toString() }),
    );
    php.on('error', (error) => {
      emitEvent('output', { category: 'stderr', output: `${error.message}\n` });
      this.finish();
    });
    php.on('exit', (code, signal) => {
      emitEvent('exited', { exitCode: code ?? 0, signal: signal ?? undefined });
      this.finish();
    });
  }

  onSocket(socket) {
    if (this.connection) {
      socket.destroy();
      return;
    }
    this.connection = new DbgpConnection(socket, {
      onInit: () => void this.onInit(),
      onOutput: (node) => this.onStream(node),
      onClose: () => void this.onConnectionClose(),
    });
  }

  async onInit() {
    try {
      await this.connection.send('feature_set', ' -n max_children -v 100');
      await this.connection.send('feature_set', ' -n max_data -v 1024');
      await this.connection.send('feature_set', ` -n max_depth -v ${MAX_DEPTH}`);
      await this.reconcileBreakpoints();
      this.startRunning('run', 'breakpoint');
    } catch (error) {
      emitEvent('output', { category: 'stderr', output: `${errorMessage(error)}\n` });
      this.finish(true);
    }
  }

  onStream(node) {
    const category = node.attrs.type === 'stderr' ? 'stderr' : 'stdout';
    emitEvent('output', { category, output: node.text });
  }

  onConnectionClose() {
    if (this.detached) return;
    this.finish(true);
  }

  /**
   * Emits `terminated` once. `kill` is only set when the debuggee has to be
   * stopped, never on the normal end of the script, so its exit code survives.
   */
  finish(kill = false) {
    if (this.terminated) return;
    this.terminated = true;
    this.paused = false;
    if (kill && this.php && this.php.exitCode === null && !this.detached) this.php.kill();
    emitEvent('terminated', {});
  }

  /* ------------------------------ resuming -------------------------------- */

  startRunning(command, reason) {
    this.paused = false;
    this.lastResumeReason = reason;
    this.references.clear();
    const args = command === 'run' ? '' : ' -d 0';
    this.connection
      .send(command, args)
      .then((node) => this.onResumeResult(node))
      .catch((error) => this.onResumeError(error));
  }

  onResumeResult(node) {
    const status = node.attrs.status;
    if (status === 'break') {
      this.paused = true;
      this.references.clear();
      emitEvent('stopped', {
        reason: this.lastResumeReason,
        threadId: THREAD_ID,
        allThreadsStopped: true,
      });
      this.reconcileBreakpoints().catch(() => undefined);
      return;
    }
    if (status === 'stopping' || status === 'stopped' || status === 'detached') {
      this.finish();
    }
  }

  onResumeError(error) {
    emitEvent('output', { category: 'stderr', output: `${errorMessage(error)}\n` });
    if (!this.paused) this.finish(true);
  }

  async resume(command, reason) {
    if (!this.connection || this.terminated) throw new Error('The PHP debugger is not running');
    if (!this.paused) throw new Error('The PHP script is already running');
    this.startRunning(command, reason);
    return {};
  }

  pause() {
    throw new Error('Pausing a running PHP script is not supported');
  }

  /* ----------------------------- breakpoints ------------------------------ */

  setBreakpoints(args) {
    const { file, breakpoints: requested } = requestedBreakpoints(args);
    this.breakpoints.set(file, requested);
    if (!this.connection || !this.paused) {
      return {
        breakpoints: requested.map((breakpoint) => ({
          verified: true,
          line: breakpoint.line,
          source: { path: file },
        })),
      };
    }
    return this.reconcileBreakpoints().then((errors) => ({
      breakpoints: requested.map((breakpoint) => {
        const key = breakpointKey(file, breakpoint);
        const message = errors.get(key);
        return {
          verified: !message,
          line: breakpoint.line,
          message,
          source: { path: file },
        };
      }),
    }));
  }

  desiredBreakpoints() {
    const desired = [];
    for (const [file, breakpoints] of this.breakpoints) {
      for (const breakpoint of breakpoints) desired.push({ file, ...breakpoint });
    }
    return desired;
  }

  reconcileBreakpoints() {
    const run = () => this.doReconcile();
    this.breakpointQueue = this.breakpointQueue.then(run, run);
    return this.breakpointQueue;
  }

  async doReconcile() {
    const errors = new Map();
    if (!this.connection || this.connection.closed) return errors;
    const desired = this.desiredBreakpoints();
    const wanted = new Set(desired.map((breakpoint) => breakpointKey(breakpoint.file, breakpoint)));
    for (const [key, id] of [...this.dbgpBreakpoints]) {
      if (wanted.has(key)) continue;
      this.dbgpBreakpoints.delete(key);
      await this.connection.send('breakpoint_remove', ` -d ${id}`).catch(() => undefined);
    }
    for (const breakpoint of desired) {
      const key = breakpointKey(breakpoint.file, breakpoint);
      if (this.dbgpBreakpoints.has(key)) continue;
      try {
        const node = await this.connection.send('breakpoint_set', this.breakpointArgs(breakpoint));
        this.dbgpBreakpoints.set(key, node.attrs.id);
      } catch (error) {
        errors.set(key, errorMessage(error));
      }
    }
    return errors;
  }

  breakpointArgs(breakpoint) {
    const uri = pathToFileURL(breakpoint.file).href;
    const condition = breakpoint.condition ? ` -- ${base64(breakpoint.condition)}` : '';
    return ` -t line -f ${quote(uri)} -n ${breakpoint.line}${condition}`;
  }

  /* ------------------------------- inspection ----------------------------- */

  async stackTrace(args) {
    if (!this.connection || !this.paused) throw new Error('The PHP script is not paused');
    const node = await this.connection.send('stack_get');
    const frames = findChildren(node, 'stack').map((frame) => ({
      id: Number(frame.attrs.level) + 1,
      name: frame.attrs.where || '{main}',
      source: { path: uriToPath(frame.attrs.filename, this.program) },
      line: Number(frame.attrs.lineno) || 1,
      column: 0,
    }));
    const start = args.startFrame ?? 0;
    const levels = args.levels ?? frames.length;
    const selected = frames.slice(start, start + levels);
    return { stackFrames: selected, totalFrames: frames.length };
  }

  scopes(args) {
    const level = Math.max(0, (args.frameId ?? 1) - 1);
    return {
      scopes: [
        {
          name: 'Locals',
          variablesReference: SCOPE_BASE + level * CONTEXTS_PER_FRAME,
          expensive: false,
        },
      ],
    };
  }

  async variables(args) {
    if (!this.connection || !this.paused) throw new Error('The PHP script is not paused');
    const reference = args.variablesReference;
    if (reference >= SCOPE_BASE) {
      const offset = reference - SCOPE_BASE;
      const level = Math.floor(offset / CONTEXTS_PER_FRAME);
      const context = offset % CONTEXTS_PER_FRAME;
      const node = await this.connection.send('context_get', ` -d ${level} -c ${context}`);
      return {
        variables: findChildren(node, 'property').map((property) =>
          this.toDapVariable(property, level, context),
        ),
      };
    }
    const handle = this.references.get(reference);
    if (!handle) return { variables: [] };
    const node = await this.connection.send(
      'property_get',
      ` -n ${quote(handle.fullname)} -d ${handle.level} -c ${handle.context}`,
    );
    const property = findChild(node, 'property');
    return {
      variables: findChildren(property, 'property').map((child) =>
        this.toDapVariable(child, handle.level, handle.context),
      ),
    };
  }

  toDapVariable(property, level, context) {
    const expandable = property.attrs.children === '1' && Number(property.attrs.numchildren) > 0;
    const variablesReference = expandable
      ? this.allocateReference(property.attrs.fullname, level, context)
      : 0;
    return {
      name: propertyName(property),
      value: propertyValue(property),
      type: property.attrs.type,
      variablesReference,
    };
  }

  allocateReference(fullname, level, context) {
    const reference = this.nextReference++;
    this.references.set(reference, { fullname, level, context });
    return reference;
  }

  async evaluate(args) {
    if (!this.connection) throw new Error('The PHP debugger is not connected');
    const level = Math.max(0, (args.frameId ?? 1) - 1);
    const node = await this.connection.send(
      'eval',
      ` -d ${level} -- ${base64(args.expression ?? '')}`,
    );
    const property = findChild(node, 'property');
    return {
      result: propertyValue(property),
      type: property?.attrs.type,
      variablesReference: property
        ? this.toDapVariable(property, level, 0).variablesReference
        : 0,
    };
  }

  /* ------------------------------ teardown -------------------------------- */

  async disconnect(args) {
    const terminate = args.terminateDebuggee !== false;
    this.detached = !terminate;
    if (this.connection && !this.connection.closed) {
      await this.connection.send(terminate ? 'stop' : 'detach').catch(() => undefined);
    }
    this.connection?.close();
    this.server?.close();
    this.server = null;
    if (terminate || !this.php) this.php?.kill();
    this.php = null;
    this.finish();
    return {};
  }
}

function breakpointKey(file, breakpoint) {
  return `${file}:${breakpoint.line}:${breakpoint.condition ?? ''}`;
}

/* ------------------------------ DAP reader ------------------------------- */

readRequests(new DebugSession());
