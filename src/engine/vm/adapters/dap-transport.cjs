#!/usr/bin/env node
/**
 * Shared DAP plumbing for codebro's in-guest debug adapters.
 *
 * The adapters run on the guest's node and speak DAP on stdin/stdout. This
 * module keeps the transport, request dispatch and reader identical for every
 * shipped adapter; each adapter only registers its language-specific handlers.
 */
'use strict';

let outSeq = 1;

/** Writes one DAP message with Content-Length framing. */
function writeDap(message) {
  const body = Buffer.from(JSON.stringify({ seq: outSeq++, ...message }));
  process.stdout.write(`Content-Length: ${body.length}\r\n\r\n`);
  process.stdout.write(body);
}

function respond(request, body) {
  writeDap({
    type: 'response',
    request_seq: request.seq,
    success: true,
    command: request.command,
    body,
  });
}

function respondError(request, message) {
  writeDap({
    type: 'response',
    request_seq: request.seq,
    success: false,
    command: request.command,
    message,
  });
}

function emitEvent(event, body) {
  writeDap({ type: 'event', event, body });
}

function errorMessage(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** The DAP requests every shipped adapter answers. */
const STANDARD_REQUESTS = [
  'initialize',
  'launch',
  'configurationDone',
  'setBreakpoints',
  'setExceptionBreakpoints',
  'threads',
  'stackTrace',
  'scopes',
  'variables',
  'evaluate',
  'continue',
  'next',
  'stepIn',
  'stepOut',
  'pause',
  'disconnect',
  'terminate',
];

/**
 * A DAP session that dispatches the standard requests to same-named methods.
 * Adapters override the methods they support; the defaults cover the optional
 * requests and the shared terminate/disconnect relationship.
 */
class DapSession {
  constructor() {
    this.requests = new Map();
    for (const command of STANDARD_REQUESTS) {
      this.requests.set(command, (args, request) => this[command](args, request));
    }
  }

  initialize() {
    return {};
  }

  setExceptionBreakpoints() {
    return {};
  }

  threads() {
    return { threads: [{ id: 1, name: 'main' }] };
  }

  pause() {
    throw new Error('Pause is not supported by this debugger');
  }

  terminate(args) {
    return this.disconnect({ ...args, terminateDebuggee: true });
  }

  handle(request) {
    if (request.type !== 'request') return;
    const handler = this.requests.get(request.command);
    if (!handler) {
      respondError(request, `Unsupported request: ${request.command}`);
      return;
    }
    Promise.resolve()
      .then(() => handler(request.arguments ?? {}, request))
      .then((body) => respond(request, body))
      .catch((error) => respondError(request, errorMessage(error)));
  }
}

/** The capabilities the in-guest adapters advertise to the dock. */
function debugCapabilities(overrides = {}) {
  return {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsTerminateRequest: true,
    supportTerminateDebuggee: true,
    supportsDelayedStackTraceLoading: false,
    exceptionBreakpointFilters: [],
    ...overrides,
  };
}

/** The program and working directory of a DAP launch request. */
function launchTarget(args, defaultCwd = '/work') {
  if (!args.program) throw new Error('launch is missing a program');
  return { program: args.program, cwd: args.cwd || defaultCwd };
}

/** The file and requested lines of a DAP setBreakpoints request. */
function requestedBreakpoints(args) {
  const file = args.source?.path;
  if (!file) throw new Error('setBreakpoints is missing a source path');
  const breakpoints = (args.breakpoints ?? args.lines?.map((line) => ({ line })) ?? []).map(
    (breakpoint) => ({ line: breakpoint.line, condition: breakpoint.condition }),
  );
  return { file, breakpoints };
}

/** Reads Content-Length framed DAP requests from stdin into a session. */
function readRequests(session) {
  let buffer = Buffer.alloc(0);
  process.stdin.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    for (;;) {
      const headerEnd = buffer.indexOf('\r\n\r\n');
      if (headerEnd < 0) return;
      const header = buffer.subarray(0, headerEnd).toString();
      const length = Number(/Content-Length:\s*(\d+)/i.exec(header)?.[1] ?? NaN);
      const start = headerEnd + 4;
      if (!Number.isFinite(length)) {
        buffer = buffer.subarray(start);
        continue;
      }
      if (buffer.length < start + length) return;
      const body = buffer.subarray(start, start + length).toString();
      buffer = buffer.subarray(start + length);
      try {
        session.handle(JSON.parse(body));
      } catch {
        // A malformed request has no seq to answer; drop it.
      }
    }
  });
}

module.exports = {
  DapSession,
  debugCapabilities,
  emitEvent,
  errorMessage,
  launchTarget,
  readRequests,
  requestedBreakpoints,
  respond,
  respondError,
  writeDap,
};
