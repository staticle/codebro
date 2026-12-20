/**
 * The VM execution engine: a real Linux guest (unkernel) that runs code the
 * fast engine cannot, starting with Racket.
 *
 * `run()` never throws: boot, asset, support and toolchain failures all come
 * back as a RunResult with a compileError and one error case per test case.
 */
import type { KernelHandle, Subprocess } from 'unkernel/web';
import type {
  CaseResult,
  CaseStatus,
  CodeEngine,
  EngineRunRequest,
  RunResult,
  TestCase,
} from '../../types';
import { programDocument } from '../driver-source';
import { resolveVmAssets, vmAssetExists, VmAssetError } from './assets';
import {
  buildCasesFile,
  commandFor,
  prepareSource,
  renderStep,
  VM_RESULT_MARKER,
  WORK_DIR,
  VmToolchainError,
} from './commands';
import type { CommandStep, LanguageCommands } from './commands';
import {
  checkVmSupport,
  ensureProvisioned,
  getGuest,
  getKernel,
  noteGuestRead,
  shutdownKernel,
  VmBootError,
  VmSupportError,
  waitForMountCache,
} from './kernel';
import type { VmGuest } from './kernel';
import { errorMessage, lineSplitter, timeoutSignal, type LineSplitter } from './util';
import { formatCaseInput } from '../driver';

const DEFAULT_RUN_TIMEOUT_MS = 15_000;
const DEFAULT_COMPILE_TIMEOUT_MS = 60_000;
const MAX_OUTPUT_BYTES = 16 * 1024 * 1024;

/** True when the VM assets are served and this browser can boot the guest. */
async function isVmAvailable(): Promise<boolean> {
  try {
    const support = await checkVmSupport();
    if (!support.ok) return false;
    const assets = await resolveVmAssets();
    const [kernel, distro] = await Promise.all([
      vmAssetExists(assets.kernelUrl, 'wasm'),
      vmAssetExists(assets.distroUrl, 'erofs'),
    ]);
    return kernel && distro;
  } catch {
    return false;
  }
}

/** The VM engine, with the guest controls the debug track needs. */
interface VmEngine extends CodeEngine {
  isVmAvailable(): Promise<boolean>;
  getKernel(): Promise<KernelHandle>;
  shutdownKernel(): Promise<void>;
}

export const vmEngine: VmEngine = {
  id: 'vm',
  isAvailable: isVmAvailable,
  isVmAvailable,
  getKernel,
  shutdownKernel,
  run: runOnVm,
};

/* ------------------------------- scheduling ------------------------------- */

// One guest and one /work directory are shared, so runs are serialized: two
// concurrent runs would otherwise overwrite each other's solution files.
let queue: Promise<unknown> = Promise.resolve();

function serialized<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function runOnVm(req: EngineRunRequest, onLog?: (line: string) => void): Promise<RunResult> {
  const started = Date.now();
  try {
    return await serialized(() => executeRun(req, onLog, started));
  } catch (err) {
    return failureResult(req, describeError(err), started);
  }
}

/* --------------------------------- running -------------------------------- */

async function executeRun(
  req: EngineRunRequest,
  onLog: ((line: string) => void) | undefined,
  started: number,
): Promise<RunResult> {
  const commands = commandFor(req.language, req.problem);
  const guest = await getGuest();
  await ensureProvisioned(guest);

  const casesJson = buildCasesFile(req.language, req.problem, req.cases);
  // The guest compiles the editor document: the harness the VM appends stays
  // below the solution, and the document starts with whatever the language
  // owns on its first line (Racket's `#lang`).
  const source = programDocument(
    req.language,
    prepareSource(req.language, req.code, { problem: req.problem, cases: req.cases }),
    req.code,
  );
  materialize(guest, commands, source, casesJson);
  await waitForMountCache();

  const compileFailure = await compileIfNeeded(guest, commands, req, onLog, started);
  if (compileFailure) return compileFailure;
  return runProgram(guest, commands, req, casesJson, onLog, started);
}

async function runStepChecked(
  guest: VmGuest,
  commands: LanguageCommands,
  step: CommandStep,
  opts: StepOptions,
): Promise<StepOutcome> {
  try {
    return await execStep(guest.vm, step, opts);
  } catch (err) {
    if (isMissingExecutable(err)) throw new VmToolchainError(commands, step.program);
    throw err;
  } finally {
    noteGuestRead();
  }
}

/** Runs the build step, if the language has one; returns a failure result or undefined. */
async function compileIfNeeded(
  guest: VmGuest,
  commands: LanguageCommands,
  req: EngineRunRequest,
  onLog: ((line: string) => void) | undefined,
  started: number,
): Promise<RunResult | undefined> {
  const step = commands.compile;
  if (!step) return undefined;

  const timeoutMs = compileTimeoutMs();
  emit(onLog, `$ ${renderStep(step)}`);
  const outcome = await runStepChecked(guest, commands, step, {
    signal: timeoutSignal(timeoutMs),
    onLog,
    timeoutMs,
  });
  if (!outcome.timedOut && outcome.exitCode === 0) return undefined;

  const message = compileFailureMessage(outcome, timeoutMs);
  const status: CaseStatus = outcome.timedOut ? 'timeout' : 'error';
  return {
    status,
    cases: req.cases.map((testCase) => errorCase(testCase, message, status)),
    compileError: message,
    durationMs: Date.now() - started,
  };
}

function compileFailureMessage(outcome: StepOutcome, timeoutMs: number): string {
  if (outcome.timedOut) return `Compilation timed out after ${formatMs(timeoutMs)}.`;
  const detail = (outcome.stderr || outcome.stdout).trim();
  return `Compilation failed (exit ${outcome.exitCode ?? 'signal'}):\n${detail || 'no compiler output'}`;
}

async function runProgram(
  guest: VmGuest,
  commands: LanguageCommands,
  req: EngineRunRequest,
  casesJson: string,
  onLog: ((line: string) => void) | undefined,
  started: number,
): Promise<RunResult> {
  const timeoutMs = runTimeoutMs();
  emit(onLog, `$ ${renderStep(commands.run)}`);
  const outcome = await runStepChecked(guest, commands, commands.run, {
    signal: timeoutSignal(timeoutMs),
    input: req.language === 'racket' ? undefined : casesJson,
    onLog,
    timeoutMs,
  });
  return mapRunResult(req, outcome, started);
}

function materialize(
  guest: VmGuest,
  commands: LanguageCommands,
  source: string,
  casesJson: string,
): void {
  const work = guest.work;
  for (const artifact of commands.artifacts) {
    try {
      work.rm(toMountPath(artifact), { recursive: true, force: true });
    } catch {
      /* nothing to remove */
    }
  }
  // Rewrite the files before every exec; the mount-cache wait in executeRun
  // covers the guest's ~1s attribute cache.
  work.writeFile(toMountPath(commands.file), source, { mode: 0o644 });
  work.writeFile(toMountPath('/work/cases.json'), casesJson, { mode: 0o644 });
  work.mkdirp('/.codebro');
}

function toMountPath(guestPath: string): string {
  if (guestPath === WORK_DIR) return '/';
  if (guestPath.startsWith(`${WORK_DIR}/`)) return guestPath.slice(WORK_DIR.length);
  return guestPath;
}

/* ------------------------------ guest process ----------------------------- */

interface StepOptions {
  signal: AbortSignal;
  timeoutMs: number;
  input?: string;
  onLog?: (line: string) => void;
}

interface StepOutcome {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: number | null;
  timedOut: boolean;
  timeoutMs: number;
}

async function execStep(vm: KernelHandle, step: CommandStep, opts: StepOptions): Promise<StepOutcome> {
  // With a logger, spawn on pipes so output streams line by line; otherwise
  // exec() collects it and takes the AbortSignal directly.
  if (opts.onLog) return spawnStep(vm, step, opts);
  try {
    const result = await vm.exec(step.program, step.args, {
      cwd: WORK_DIR,
      env: step.env,
      input: opts.input,
      signal: opts.signal,
      maxBuffer: MAX_OUTPUT_BYTES,
    });
    return { ...result, timedOut: opts.signal.aborted, timeoutMs: opts.timeoutMs };
  } catch (err) {
    if (opts.signal.aborted) return timedOutOutcome(opts.timeoutMs);
    throw err;
  }
}

async function spawnStep(vm: KernelHandle, step: CommandStep, opts: StepOptions): Promise<StepOutcome> {
  const proc = await startSubprocess(vm, step, opts);
  if (!proc) return timedOutOutcome(opts.timeoutMs);

  const stopKilling = killOnAbort(opts.signal, proc);
  const output = await pipeAndCollect(proc, opts);
  const end = await proc.ended.catch(() => null);
  stopKilling();

  return {
    ...output,
    exitCode: end && end.type === 'exit' ? end.code : null,
    signal: end && end.type === 'signal' ? end.signal : null,
    timedOut: opts.signal.aborted,
    timeoutMs: opts.timeoutMs,
  };
}

/** Spawns on pipes; undefined when the run was aborted before it started. */
async function startSubprocess(
  vm: KernelHandle,
  step: CommandStep,
  opts: StepOptions,
): Promise<Subprocess | undefined> {
  try {
    return await vm.spawn(step.program, step.args, {
      pty: false,
      cwd: WORK_DIR,
      env: step.env,
      signal: opts.signal,
    });
  } catch (err) {
    if (opts.signal.aborted) return undefined;
    throw err;
  }
}

/** Kills the guest process when the judge timeout fires; returns the cleanup. */
function killOnAbort(signal: AbortSignal, proc: Subprocess): () => void {
  const kill = (): void => {
    try {
      proc.kill('KILL');
    } catch {
      /* already gone */
    }
  };
  signal.addEventListener('abort', kill, { once: true });
  if (signal.aborted) kill();
  return () => signal.removeEventListener('abort', kill);
}

interface CollectedOutput {
  stdout: string;
  stderr: string;
}

async function pipeAndCollect(proc: Subprocess, opts: StepOptions): Promise<CollectedOutput> {
  const outLines = lineSplitter((line) => emit(opts.onLog, line));
  const errLines = lineSplitter((line) => emit(opts.onLog, `[stderr] ${line}`));
  const stdout = readStream(proc.stdout, outLines);
  const stderr = readStream(proc.stderr, errLines);
  await writeInput(proc, opts.input);
  const [out, err] = await Promise.all([stdout, stderr]);
  outLines.flush();
  errLines.flush();
  return { stdout: out, stderr: err };
}

function timedOutOutcome(timeoutMs: number): StepOutcome {
  return { stdout: '', stderr: '', exitCode: null, signal: null, timedOut: true, timeoutMs };
}

async function writeInput(proc: Subprocess, input: string | undefined): Promise<void> {
  const writer = openStdin(proc);
  if (!writer) return;
  await writeQuietly(writer, input);
  await closeQuietly(writer);
}

function openStdin(proc: Subprocess): WritableStreamDefaultWriter<Uint8Array | string> | undefined {
  try {
    return proc.stdin.getWriter();
  } catch {
    return undefined; // the program already exited
  }
}

async function writeQuietly(
  writer: WritableStreamDefaultWriter<Uint8Array | string>,
  input: string | undefined,
): Promise<void> {
  if (!input) return;
  try {
    await writer.write(input);
  } catch {
    /* the program exited without reading stdin */
  }
}

async function closeQuietly(writer: WritableStreamDefaultWriter<Uint8Array | string>): Promise<void> {
  try {
    await writer.close();
  } catch {
    /* already closed */
  }
}

async function readStream(
  stream: ReadableStream<Uint8Array>,
  splitter: LineSplitter,
): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let all = '';
  let truncated = false;
  const append = (text: string): void => {
    if (!text) return;
    if (all.length + text.length <= MAX_OUTPUT_BYTES) {
      all += text;
      splitter.push(text);
      return;
    }
    const kept = text.slice(0, Math.max(0, MAX_OUTPUT_BYTES - all.length));
    all += kept;
    splitter.push(kept);
    if (!truncated) {
      truncated = true;
      splitter.push('\n[output truncated]\n');
    }
  };
  for (;;) {
    let chunk: ReadableStreamReadResult<Uint8Array>;
    try {
      chunk = await reader.read();
    } catch {
      break; // the session was killed or lost; keep what we have
    }
    if (chunk.done) break;
    append(decoder.decode(chunk.value, { stream: true }));
  }
  append(decoder.decode());
  return all;
}

function emit(onLog: ((line: string) => void) | undefined, line: string): void {
  if (!onLog) return;
  try {
    onLog(line);
  } catch {
    /* a logger must never break the run */
  }
}

function isMissingExecutable(err: unknown): boolean {
  const candidate = err as { code?: string; guestCode?: string; message?: string };
  if (candidate?.guestCode === 'ENOENT') return true;
  return candidate?.code === 'EREMOTE' && /No such file|not found/i.test(candidate.message ?? '');
}

/* -------------------------------- results --------------------------------- */

interface Marker {
  caseId: string;
  ok: boolean;
  actual?: string;
  message?: string;
}

function mapRunResult(req: EngineRunRequest, outcome: StepOutcome, started: number): RunResult {
  const { markers, segments } = parseMarkerOutput(outcome.stdout);
  const stderr = outcome.stderr.trim();
  const compileError = runCompileError(markers, outcome, stderr);
  const context: CaseContext = { stderr, timedOut: outcome.timedOut, timeoutMs: outcome.timeoutMs };

  const cases = req.cases.map((testCase) =>
    toCaseResult(testCase, markers, segments, context),
  );

  return {
    status: overallStatus(cases, compileError),
    cases,
    compileError,
    durationMs: Date.now() - started,
  };
}

interface CaseContext {
  stderr: string;
  timedOut: boolean;
  timeoutMs: number;
}

/**
 * No marker at all plus a failed exit is what a syntax/module error looks
 * like for Racket; the stderr is the only useful diagnostic.
 */
function runCompileError(
  markers: Map<string, Marker>,
  outcome: StepOutcome,
  stderr: string,
): string | undefined {
  if (markers.size > 0 || outcome.timedOut || !failedExit(outcome)) return undefined;
  return stderr || `The program exited with code ${outcome.exitCode ?? outcome.signal} before printing a result.`;
}

function failedExit(outcome: StepOutcome): boolean {
  return outcome.exitCode !== null ? outcome.exitCode !== 0 : outcome.signal !== null;
}

function toCaseResult(
  testCase: TestCase,
  markers: Map<string, Marker>,
  segments: Map<string, string>,
  context: CaseContext,
): CaseResult {
  const marker = markers.get(testCase.id);
  const stdout = segments.get(testCase.id) ?? '';
  if (!marker) return missingMarkerCase(testCase, context, stdout);
  if (!marker.ok) {
    return errorCase(testCase, marker.message ?? 'The case failed.', 'error', stdout, marker.actual);
  }
  const actual = marker.actual ?? '';
  return {
    caseId: testCase.id,
    status: outputsMatch(testCase.expected, actual) ? 'pass' : 'fail',
    input: JSON.stringify(testCase.args),
    expected: testCase.expected,
    actual,
    stdout,
  };
}

function missingMarkerCase(
  testCase: TestCase,
  context: CaseContext,
  stdout: string,
): CaseResult {
  if (context.timedOut) {
    return errorCase(testCase, `Timed out after ${formatMs(context.timeoutMs)}.`, 'timeout', stdout);
  }
  return errorCase(
    testCase,
    context.stderr || `No ${VM_RESULT_MARKER} marker was printed for this case.`,
    'error',
    stdout,
  );
}

function parseMarkerOutput(stdout: string): {
  markers: Map<string, Marker>;
  segments: Map<string, string>;
} {
  const markers = new Map<string, Marker>();
  const segments = new Map<string, string>();
  let buffer: string[] = [];
  let lastId: string | undefined;

  for (const raw of stdout.split('\n')) {
    const line = raw.replace(/\r$/, '');
    const marker = markerIn(line);
    if (!marker) {
      buffer.push(line);
      continue;
    }
    segments.set(marker.caseId, buffer.join('\n'));
    markers.set(marker.caseId, marker);
    lastId = marker.caseId;
    buffer = [];
  }

  appendTrailingOutput(segments, lastId, buffer);
  return { markers, segments };
}

function markerIn(line: string): Marker | undefined {
  const at = line.indexOf(VM_RESULT_MARKER);
  if (at < 0) return undefined;
  return parseMarker(line.slice(at + VM_RESULT_MARKER.length).trim());
}

function appendTrailingOutput(
  segments: Map<string, string>,
  lastId: string | undefined,
  buffer: string[],
): void {
  if (!lastId || buffer.join('').trim().length === 0) return;
  const previous = segments.get(lastId) ?? '';
  segments.set(lastId, [previous, buffer.join('\n')].filter(Boolean).join('\n'));
}

interface RawMarker {
  caseId?: unknown;
  status?: unknown;
  ok?: unknown;
  actual?: unknown;
  message?: unknown;
}

function parseMarker(json: string): Marker | undefined {
  const value = parseJsonObject(json);
  if (!value || typeof value.caseId !== 'string') return undefined;
  return {
    caseId: value.caseId,
    ok: isOkMarker(value),
    actual: markerActual(value.actual),
    message: markerMessage(value.message),
  };
}

function parseJsonObject(json: string): RawMarker | undefined {
  try {
    const value: unknown = JSON.parse(json);
    return value && typeof value === 'object' ? (value as RawMarker) : undefined;
  } catch {
    return undefined;
  }
}

function isOkMarker(value: RawMarker): boolean {
  return value.ok === true || value.status === 'ok' || value.status === 'pass';
}

function markerActual(actual: unknown): string | undefined {
  if (actual === undefined) return undefined;
  return typeof actual === 'string' ? actual : JSON.stringify(actual);
}

function markerMessage(message: unknown): string | undefined {
  return typeof message === 'string' ? message : undefined;
}

/** Compare JSON-ish outputs: parse both, sort object keys, fall back to text. */
function outputsMatch(expected: string, actual: string): boolean {
  const a = normalizeOutput(expected);
  const b = normalizeOutput(actual);
  if (a === b) return true;
  // A bare string expected against a JSON-quoted actual (or the reverse).
  return a === unquote(b) || b === unquote(a);
}

function normalizeOutput(value: string): string {
  const trimmed = value.trim();
  try {
    return JSON.stringify(sortValue(JSON.parse(trimmed)));
  } catch {
    return trimmed.replace(/\s+/g, ' ');
  }
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(record)
        .sort()
        .map((key) => [key, sortValue(record[key])]),
    );
  }
  return value;
}

function unquote(value: string): string {
  return value.length >= 2 && value.startsWith('"') && value.endsWith('"')
    ? value.slice(1, -1)
    : value;
}

const STATUS_PRIORITY: CaseStatus[] = ['timeout', 'error', 'fail'];

function overallStatus(cases: CaseResult[], compileError: string | undefined): CaseStatus {
  if (compileError) return 'error';
  return (
    STATUS_PRIORITY.find((status) => cases.some((testCase) => testCase.status === status)) ??
    'pass'
  );
}

function errorCase(
  testCase: { id: string; args: Record<string, string>; expected: string },
  message: string,
  status: CaseStatus,
  stdout = '',
  actual?: string,
): CaseResult {
  return {
    caseId: testCase.id,
    status,
    input: formatCaseInput(testCase),
    expected: testCase.expected,
    actual,
    stdout,
    stderr: message,
  };
}

function failureResult(req: EngineRunRequest, message: string, started: number): RunResult {
  const status: CaseStatus = /timed? ?out/i.test(message) ? 'timeout' : 'error';
  return {
    status,
    cases: req.cases.map((testCase) => errorCase(testCase, message, status)),
    compileError: message,
    durationMs: Date.now() - started,
  };
}

function describeError(err: unknown): string {
  const hinted = asHintedError(err);
  if (hinted) return `${hinted.message} ${hinted.hint}`.trim();
  if (err instanceof VmSupportError || err instanceof VmToolchainError) return err.message;
  return `VM run failed: ${errorMessage(err)}`;
}

function asHintedError(err: unknown): { message: string; hint: string } | undefined {
  if (err instanceof VmAssetError || err instanceof VmBootError) return err;
  return undefined;
}

/* --------------------------------- config --------------------------------- */

function runTimeoutMs(): number {
  const configured = Number(import.meta.env.VITE_VM_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_RUN_TIMEOUT_MS;
}

function compileTimeoutMs(): number {
  const configured = Number(import.meta.env.VITE_VM_COMPILE_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_COMPILE_TIMEOUT_MS;
}

function formatMs(ms: number): string {
  return ms % 1000 === 0 ? `${ms / 1000}s` : `${ms}ms`;
}
