import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';
import { LSP_SERVERS } from '../src/engine/vm/lsp';

/**
 * The Rust language server in a Web Worker: a rust-analyzer subset built from
 * the ra_ap_* crates and compiled to wasm32-wasip1, with no unkernel guest.
 *
 * The spec drives the same `startLanguageServer` -> `LspClient` path the editor
 * uses, in headless Chromium, and asserts real rust-analyzer answers: a type
 * mismatch with an exact range for an erroneous buffer, an empty publish for a
 * valid one, and hover/completion/definition on a small struct. It also pins
 * that the worker path never boots the guest: no /vm/ request, no boot stage.
 *
 * Until the shared registry selects the worker for Rust (LSP_SERVERS'
 * `runtime: 'worker'` plus the Rust worker in start.ts), the test is skipped:
 * without that wiring startLanguageServer would boot the guest, which this
 * test is specifically about avoiding.
 */

interface ProbePosition {
  line: number;
  character: number;
}

interface LspDiagnostic {
  message: string;
  severity?: number;
  source?: string;
  range: { start: ProbePosition; end: ProbePosition };
}

interface ProbeReport {
  /** Wall time from starting the server to the first diagnostics publish. */
  ms: number;
  /** The first publish, or null when the server never published. */
  diagnostics: LspDiagnostic[] | null;
  /** The publish after `changedCode`, when one was sent. */
  changed: LspDiagnostic[] | null;
  completion: string[];
  hover: unknown;
  definition: { uri: string; range: { start: ProbePosition; end: ProbePosition } }[];
  supportsResolve: boolean;
}

interface ProbeOptions {
  code: string;
  /** Full-document change applied after the first publish, when set. */
  changedCode?: string;
  completion?: ProbePosition;
  hover?: ProbePosition;
  definition?: ProbePosition;
}

/** Starts a Rust server for the code, waits for its first publish, probes it. */
async function probe(page: Page, options: ProbeOptions): Promise<ProbeReport> {
  return page.evaluate(async (probeOptions): Promise<ProbeReport> => {
    interface Position {
      line: number;
      character: number;
    }
    interface Diagnostic {
      message: string;
      severity?: number;
      source?: string;
      range: { start: Position; end: Position };
    }
    interface Client {
      diagnostics(): Diagnostic[];
      diagnosticsPublished(): boolean;
      didChange(text: string): void;
      onDiagnostics(listener: (params: { diagnostics: Diagnostic[] }) => void): () => void;
      completion(position: Position): Promise<{ label: string }[]>;
      supportsCompletionResolve(): boolean;
      hover(position: Position): Promise<unknown>;
      definition(position: Position): Promise<unknown[]>;
      dispose(): Promise<void>;
    }

    const modulePath = '/src/engine/lsp/start.ts';
    const module = (await import(modulePath)) as {
      startLanguageServer(options: Record<string, unknown>): Promise<Client>;
    };
    const started = performance.now();
    const client = await module.startLanguageServer({
      language: 'rust',
      code: probeOptions.code,
      timeoutMs: 300_000,
      onLog: (line: string) => console.log(`[lsp] ${line}`),
    });
    try {
      const diagnostics = await new Promise<Diagnostic[] | null>((resolve) => {
        // A fast server can publish between didOpen and this subscription;
        // the client caches its last publish, so start from that.
        if (client.diagnosticsPublished()) {
          resolve(client.diagnostics());
          return;
        }
        const timer = setTimeout(() => {
          stop();
          resolve(null);
        }, 240_000);
        const stop = client.onDiagnostics(() => {
          clearTimeout(timer);
          stop();
          resolve(client.diagnostics());
        });
      });
      const completion = probeOptions.completion
        ? (await client.completion(probeOptions.completion)).map((item) => item.label)
        : [];
      // A full-document change must be re-analyzed and re-published: wait for
      // the publish that follows the didChange, not the cached first one.
      let changed: Diagnostic[] | null = null;
      if (probeOptions.changedCode !== undefined) {
        changed = await new Promise<Diagnostic[] | null>((resolve) => {
          const timer = setTimeout(() => {
            stop();
            resolve(null);
          }, 240_000);
          const stop = client.onDiagnostics(() => {
            clearTimeout(timer);
            stop();
            resolve(client.diagnostics());
          });
          client.didChange(probeOptions.changedCode!);
        });
      }
      return {
        ms: performance.now() - started,
        diagnostics: diagnostics as LspDiagnostic[] | null,
        changed: changed as LspDiagnostic[] | null,
        completion,
        hover: probeOptions.hover ? await client.hover(probeOptions.hover) : null,
        definition: probeOptions.definition
          ? ((await client.definition(probeOptions.definition)) as ProbeReport['definition'])
          : [],
        supportsResolve: client.supportsCompletionResolve(),
      };
    } finally {
      await client.dispose().catch(() => undefined);
    }
  }, options);
}

/** The source text a diagnostic range covers, for exact-range assertions. */
function textAt(code: string, range: LspDiagnostic['range']): string {
  const lines = code.split('\n');
  const offset = (position: ProbePosition): number =>
    lines.slice(0, position.line).reduce((total, line) => total + line.length + 1, 0) +
    position.character;
  return code.slice(offset(range.start), offset(range.end));
}

/** Where `needle` starts, as an LSP position (0-based). */
function positionOf(code: string, needle: string, delta = 0): ProbePosition {
  const index = code.indexOf(needle);
  const before = code.slice(0, index + delta);
  const line = before.split('\n').length - 1;
  return { line, character: index + delta - (before.lastIndexOf('\n') + 1) };
}

const workerHosted = LSP_SERVERS.rust?.runtime === 'worker';

/** A type mismatch: `"str"` is not an i32. */
const INVALID = [
  'struct Point { x: i32, y: i32 }',
  'fn make() -> Point { Point { x: 1, y: 2 } }',
  'fn main() {',
  '    let p = make();',
  '    let bad: i32 = "str";',
  '}',
  '',
].join('\n');

/** Valid Rust with no warnings: fields read, values used. */
const VALID = [
  'struct Point { x: i32, y: i32 }',
  'fn make() -> Point { Point { x: 1, y: 2 } }',
  'fn main() {',
  '    let p = make();',
  '    let n: i32 = p.x + p.y;',
  '    let _ = n;',
  '}',
  '',
].join('\n');

/** Hover, field completion after `p.`, and definition of `make`. */
const FEATURES = [
  'struct Point { x: i32, y: i32 }',
  'fn make() -> Point { Point { x: 1, y: 2 } }',
  'fn main() {',
  '    let p = make();',
  '    let q = p.x;',
  '    let _ = q;',
  '}',
  '',
].join('\n');

/** Records /vm/ requests during one test: a worker boot has none. */
function trackVmRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) requests.push(request.url());
  });
  return requests;
}

test.describe('Rust worker language server', () => {
  test('publishes a located type mismatch for an invalid buffer', async ({
    workerPage: page,
  }) => {
    test.skip(!workerHosted, 'The Rust worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const vmRequests = trackVmRequests(page);
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const report = await probe(page, { code: INVALID });
    console.log(
      `[lsp-rust] invalid buffer ${report.ms}ms ${JSON.stringify(report.diagnostics)}`,
    );

    expect(report.diagnostics, 'the Rust server never published diagnostics').not.toBeNull();
    const mismatch = (report.diagnostics ?? []).find((diagnostic) =>
      diagnostic.message.includes('expected i32, found'),
    );
    expect(mismatch, JSON.stringify(report.diagnostics)).toBeDefined();
    expect(mismatch?.severity).toBe(1);
    expect(mismatch?.source).toBe('rust-analyzer');
    // The range is a real span: it covers exactly the offending expression.
    expect(textAt(INVALID, mismatch!.range)).toBe('"str"');

    expect(vmRequests, 'the Rust worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });

  test('re-analyzes and re-publishes after a full-document change', async ({
    workerPage: page,
  }) => {
    test.skip(!workerHosted, 'The Rust worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);

    const report = await probe(page, { code: INVALID, changedCode: VALID });
    console.log(
      `[lsp-rust] change first=${JSON.stringify(report.diagnostics)} ` +
        `changed=${JSON.stringify(report.changed)}`,
    );

    expect(report.diagnostics, 'the Rust server never published diagnostics').not.toBeNull();
    expect(report.diagnostics?.length).toBeGreaterThan(0);
    // The didChange was re-analyzed: the fixed buffer publishes an empty list.
    expect(report.changed, 'the Rust server never re-published after didChange').not.toBeNull();
    expect(report.changed).toEqual([]);
  });

  test('publishes an empty list for a valid buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Rust worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const vmRequests = trackVmRequests(page);
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const report = await probe(page, { code: VALID });
    console.log(`[lsp-rust] valid buffer ${report.ms}ms ${JSON.stringify(report.diagnostics)}`);

    // An empty publish, not a missing one: the server answered for this buffer.
    expect(report.diagnostics, 'the Rust server never published diagnostics').not.toBeNull();
    expect(report.diagnostics).toEqual([]);

    expect(vmRequests, 'the Rust worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });

  test('answers hover, field completion and definition', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Rust worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);

    const report = await probe(page, {
      code: FEATURES,
      hover: positionOf(FEATURES, 'let p = make();', 'let p'.length - 1),
      completion: positionOf(FEATURES, 'p.x', 2),
      definition: positionOf(FEATURES, 'make();', 1),
    });
    console.log(
      `[lsp-rust] features completion=${JSON.stringify(report.completion.slice(0, 12))} ` +
        `hover=${JSON.stringify(report.hover).slice(0, 400)} ` +
        `definition=${JSON.stringify(report.definition)}`,
    );

    const hover = JSON.stringify(report.hover);
    expect(hover).toContain('Point');
    expect(report.completion).toEqual(expect.arrayContaining(['x', 'y']));
    expect(report.definition).toHaveLength(1);
    expect(report.definition[0].uri).toContain('solution.rs');
    expect(report.definition[0].range.start.line).toBe(1);
    expect(textAt(FEATURES, report.definition[0].range)).toBe('make');
    // Only the fields the server really resolves are advertised.
    expect(report.supportsResolve).toBe(false);
  });
});
