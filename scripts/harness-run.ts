/**
 * How one generated harness program runs natively in the Docker shim.
 *
 * The browser workers are the authority on behavior, but the shim re-runs the
 * same programs with native toolchains. The LeetCode pipeline and the shipped
 * problem verifier share this contract so both interpret a program's output the
 * same way.
 */
import {
  ERLANG_RESULT_MARKER,
  erlangCaseRecords,
  parseErlangTermPayload,
} from '../src/engine/fast/erlang-harness';
import { outputsMatch } from '../src/engine/fast/harness';
import type { LanguageId } from '../src/types';

/** Shell command that compiles and runs one language's program. */
export const RUN_COMMANDS: Record<LanguageId, string> = {
  python3: 'python3 -u Main.py',
  python: 'python3 -u Main.py',
  javascript: 'node --max-old-space-size=1024 run.cjs',
  typescript: 'node --max-old-space-size=1024 run.cjs',
  java: 'javac -d out Main.java && java -cp out Main',
  // -O0: the optimizer dominates the compile of a harness with hundreds of
  // embedded cases, while the cases themselves run in well under a second.
  cpp: 'clang++ -std=c++20 -O0 Main.cpp -o out.bin && ./out.bin',
  // -lm: the C prelude includes <math.h>, and clang does not link libm on its
  // own, so sqrt/sin/etc. fail to resolve without it (glibc 2.39 still needs it).
  c: 'clang -std=c17 -O0 Main.c -o out.bin -lm && ./out.bin',
  go: 'go build -o out.bin Main.go && ./out.bin',
  rust: 'rustc --edition 2021 -C opt-level=0 Main.rs -o out.bin && ./out.bin',
  ruby: 'ruby run.rb',
  php: 'php Main.php',
  swift: 'swiftc -Onone Main.swift -o out.bin -Xlinker -lm && ./out.bin',
  dart: 'dart run Main.dart',
  // `dotnet build` writes the assembly and its runtimeconfig into `out`; the
  // project file `writeProgram` emits names the assembly after itself.
  csharp: 'dotnet build Main.csproj --nologo -v q -o out && dotnet out/Main.dll',
  // The Kotlin harness compiles to JS and `run.mjs` imports the result.
  kotlin: 'kotlinc-js Main.kt -Xuse-deprecated-legacy-compiler -output out.js && node run.mjs',
  // `scala` puts the Scala libraries on the classpath; plain `java` would not.
  scala: 'scalac -d out Main.scala && scala -classpath out __CodebroHarness',
  // `run.exs` is the worker's setup script plus one script per case; Jason is
  // the one runtime library those scripts expect, compiled into the image.
  elixir: 'elixir -pa /opt/jason/ebin run.exs',
  // The harness compiles the user's module itself; `run.escript` puts its beam
  // on the code path and invokes it.
  erlang: 'mkdir -p out && erlc -o out codebro_fast_harness.erl && escript run.escript',
  racket: 'racket Main.rkt',
};

/** Startup/compile budget per language, in seconds. */
const TIMEOUTS: Partial<Record<LanguageId, number>> = {
  python3: 15,
  python: 15,
  javascript: 15,
  typescript: 15,
  php: 15,
  ruby: 15,
  c: 60,
  cpp: 60,
  java: 60,
  go: 60,
  rust: 90,
  swift: 120,
  dart: 90,
  elixir: 60,
  erlang: 60,
  racket: 60,
};

/** Per-case run budget, in milliseconds, added to the startup budget. */
const CASE_BUDGET_MS: Partial<Record<LanguageId, number>> = {
  python3: 1200,
  python: 1200,
  ruby: 800,
  php: 500,
  javascript: 100,
  typescript: 100,
  c: 150,
  cpp: 150,
  java: 200,
  go: 100,
  rust: 150,
  swift: 200,
  dart: 200,
  elixir: 200,
  erlang: 200,
  racket: 200,
};

/** Rough compile cost per program, used to balance shards. */
export const LANGUAGE_WEIGHT: Partial<Record<LanguageId, number>> = {
  swift: 6,
  cpp: 5,
  java: 4,
  rust: 4,
  dart: 4,
  c: 3,
  go: 2,
  elixir: 2,
  erlang: 2,
  racket: 2,
};

/** A per-program timeout: compile/startup plus a per-case run budget. */
export function timeoutFor(language: LanguageId, caseCount: number): number {
  const startup = (TIMEOUTS[language] ?? 60) * 1000;
  const budget = (CASE_BUDGET_MS[language] ?? 200) * caseCount;
  return Math.max(10, Math.min(600, Math.round((startup + budget) / 1000)));
}

/** One case outcome as the harnesses report it. */
export interface Outcome {
  ok: boolean;
  actual?: string;
  error?: string;
}

/** Ruby prints its harness's final value as one JSON array. */
function parseRubyResults(stdout: string): Map<string, Outcome> {
  const outcomes = new Map<string, Outcome>();
  const line = stdout
    .trim()
    .split('\n')
    .reverse()
    .find((entry) => entry.startsWith('['));
  if (!line) return outcomes;
  try {
    for (const record of JSON.parse(line) as {
      caseId: string;
      ok: boolean;
      actual?: unknown;
      error?: string;
    }[]) {
      outcomes.set(record.caseId, {
        ok: record.ok === true,
        actual: typeof record.actual === 'string' ? record.actual : JSON.stringify(record.actual),
        error: record.error,
      });
    }
  } catch {
    /* no results */
  }
  return outcomes;
}

/** Text after a marker, decoded for languages that wrap the JSON. */
function markerPayload(language: LanguageId, text: string): string {
  // The Elixir harness base64-encodes its JSON (AtomVM's inspect truncates).
  return language === 'elixir' ? Buffer.from(text, 'base64').toString('utf8') : text;
}

/** Every `__CODEBRO_RESULT__<json>` line, as the other harnesses print them. */
function parseMarkedResults(language: LanguageId, stdout: string): Map<string, Outcome> {
  const outcomes = new Map<string, Outcome>();
  for (const line of stdout.split('\n')) {
    const index = line.indexOf('__CODEBRO_RESULT__');
    if (index < 0) continue;
    try {
      const payload = JSON.parse(
        markerPayload(language, line.slice(index + '__CODEBRO_RESULT__'.length)),
      ) as {
        caseId?: string;
        ok?: boolean;
        status?: string;
        actual?: unknown;
        error?: string;
        message?: string;
      };
      if (!payload.caseId) continue;
      outcomes.set(payload.caseId, {
        // Racket reports a `status`; the others an `ok` flag.
        ok: payload.ok === true || payload.status === 'ok',
        actual: typeof payload.actual === 'string' ? payload.actual : JSON.stringify(payload.actual),
        error: payload.error ?? payload.message,
      });
    } catch {
      /* malformed line */
    }
  }
  return outcomes;
}

/** Decodes the Erlang harness's external-term payload. */
function parseErlangResults(stdout: string): Map<string, Outcome> {
  const outcomes = new Map<string, Outcome>();
  const index = stdout.lastIndexOf(ERLANG_RESULT_MARKER);
  if (index < 0) return outcomes;
  try {
    const payload = parseErlangTermPayload(stdout.slice(index + ERLANG_RESULT_MARKER.length));
    for (const record of erlangCaseRecords(payload)) {
      outcomes.set(record.caseId, {
        ok: record.ok,
        actual: typeof record.actual === 'string' ? record.actual : JSON.stringify(record.actual),
        error: record.error,
      });
    }
  } catch {
    /* malformed payload */
  }
  return outcomes;
}

/** Parses one language's result file into per-case outcomes. */
export function parseResults(language: LanguageId, stdout: string): Map<string, Outcome> {
  if (language === 'ruby') return parseRubyResults(stdout);
  if (language === 'erlang') return parseErlangResults(stdout);
  return parseMarkedResults(language, stdout);
}

/**
 * Compares a run's actual output with the reference's expected text. A driver
 * that returns a JSON string hands it over already decoded, so `202` arrives
 * where the expected text says `"202"` and the number/string kinds disagree on
 * every case. Retrying the comparison with the string re-encoded restores the
 * quotes the driver meant; it can only add a match, never remove one.
 */
export function actualMatches(actual: string, expected: string): boolean {
  return outputsMatch(actual, expected) || outputsMatch(JSON.stringify(actual), expected);
}

/** Structural equality: objects ignore key order, numbers compare by value. */
function valuesMatch(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => valuesMatch(item, b[index]));
  }
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
    const left = a as Record<string, unknown>;
    const right = b as Record<string, unknown>;
    const keys = Object.keys(left);
    return (
      keys.length === Object.keys(right).length &&
      keys.every((key) => key in right && valuesMatch(left[key], right[key]))
    );
  }
  return false;
}

/**
 * Compares one language's actual output with a reference record: the driver's
 * text against the record's compact JSON, or the record's JSON text against the
 * text it would answer when a driver hands JSON text back as a value. When the
 * text differs only in key order or number formatting - a sorted map, a `1.0`
 * where the record says `1` - the structural comparison still passes.
 */
export function matchesLanguageOutput(
  actual: string | undefined,
  record: Record<string, unknown>,
): boolean {
  if (actual === undefined) return false;
  const text = JSON.stringify(record);
  if (actualMatches(actual, text) || actualMatches(actual, JSON.stringify(text))) return true;
  let parsed: unknown;
  try {
    parsed = JSON.parse(actual);
  } catch {
    return false;
  }
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return false;
    }
  }
  return valuesMatch(parsed, record);
}
