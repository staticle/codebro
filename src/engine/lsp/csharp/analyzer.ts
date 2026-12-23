/**
 * The C# analyzer behind the worker-hosted language server.
 *
 * Each request is one `RunCode` call in the .NET wasm runtime: the fixed
 * wrapper in `analyzer-source.ts` is compiled, reads the request JSON from
 * stdin, and prints one `__CODEBRO_LSP__{json}` line. The runtime boots lazily
 * on the first request and stays warm for the worker's lifetime.
 */
import { invokeCSharp, loadCSharpRuntime } from '../../fast/csharp-runtime';
import { ANALYZER_MARKER, ANALYZER_SOURCE } from './analyzer-source';

interface AnalyzerPosition {
  line: number;
  character: number;
}

export type AnalyzerKind = 'diagnostics' | 'completion' | 'hover' | 'definition';

interface AnalyzerRequest {
  kind: AnalyzerKind;
  code: string;
  uri: string;
  position?: AnalyzerPosition;
}

export interface AnalyzerDiagnostic {
  line: number;
  character: number;
  endLine: number;
  endCharacter: number;
  /** LSP severity: 1 error, 2 warning, 3 information, 4 hint. */
  severity: number;
  code: string;
  message: string;
}

export interface AnalyzerCompletionItem {
  label: string;
  /** LSP CompletionItemKind, mapped from the Roslyn symbol kind. */
  kind?: number;
  detail?: string;
}

interface AnalyzerLocation {
  uri: string;
  startLine: number;
  startCharacter: number;
  endLine: number;
  endCharacter: number;
}

export type AnalyzerReply =
  | { kind: 'diagnostics'; diagnostics: AnalyzerDiagnostic[] }
  | { kind: 'completion'; items: AnalyzerCompletionItem[] }
  | {
      kind: 'hover';
      contents: string | null;
      symbolKind?: string;
      startLine?: number;
      startCharacter?: number;
      endLine?: number;
      endCharacter?: number;
    }
  | { kind: 'definition'; locations: AnalyzerLocation[] }
  | { kind: 'error'; message: string };

/** The JSON payload the runtime's `RunCode` host method returns. */
interface RunCodeResult {
  success?: boolean;
  output?: string;
  errors?: { id?: string; message: string; line?: number; column?: number }[];
}

function parseRunResult(raw: string): RunCodeResult {
  try {
    return JSON.parse(raw) as RunCodeResult;
  } catch {
    return { success: false, errors: [{ message: raw }] };
  }
}

function failureMessage(result: RunCodeResult): string {
  const errors = result.errors ?? [];
  if (errors.length === 0) return 'the analyzer exited without a result';
  return errors
    .map((error) => `${error.id ? `${error.id}: ` : ''}${error.message}`)
    .join('\n');
}

/** The analyzer's reply line, from the runtime's captured stdout. */
function parseAnalyzerReply(output: string): AnalyzerReply {
  const lines = output.split('\n');
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const line = lines[index];
    const at = line.indexOf(ANALYZER_MARKER);
    if (at < 0) continue;
    try {
      return JSON.parse(line.slice(at + ANALYZER_MARKER.length)) as AnalyzerReply;
    } catch {
      break;
    }
  }
  throw new Error(`the C# analyzer printed no reply (output: ${output.slice(-300) || 'empty'})`);
}

/** Runs one analyzer request; the runtime boots on the first call. */
export async function runAnalyzer(request: AnalyzerRequest): Promise<AnalyzerReply> {
  await loadCSharpRuntime();
  const result = parseRunResult(
    await invokeCSharp('RunCode', ANALYZER_SOURCE, JSON.stringify(request)),
  );
  if (result.success !== true) throw new Error(failureMessage(result));
  const reply = parseAnalyzerReply(result.output ?? '');
  if (reply.kind === 'error') throw new Error(reply.message);
  return reply;
}
