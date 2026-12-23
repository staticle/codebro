/**
 * Statement-level instrumentation of a Rust program.
 *
 * Miri interprets the program but exposes no interpreter API, so the debugger
 * inserts a probe in front of each statement: `__codebro_hit(file, line,
 * depth, &[("name", value), …])` prints a snapshot of the locals in scope and
 * then reads stdin. The stdin read is the stop: the WASI shim blocks the wasm
 * there while the DAP shell serves requests from the mailbox.
 *
 * Probes are prepended to the statement's own line, so the instrumented
 * program keeps the source's line numbers and Miri's frames report the
 * original location. The prelude appended at the end declares the probe, the
 * snapshot helpers and Miri's backtrace shims.
 *
 * The scope analysis is a line scanner, not a Rust parser: it tracks brace
 * depth, function bodies with their parameters and `let` bindings per block.
 * A probe snapshots plain identifiers only; snapshotting a value that is
 * borrowed, moved or not `Debug` is a compile error, which the backend
 * handles by dropping that probe's snapshot and retrying.
 */

/** One statement position in the instrumented program. */
interface ProbeSite {
  /** 1-based source line (the probe sits on it, so it does not shift). */
  line: number;
  /** Brace nesting depth of the statement. */
  depth: number;
  /** Local names visible before the statement runs. */
  locals: string[];
}

interface InstrumentedRust {
  code: string;
  probes: ProbeSite[];
  lineCount: number;
}

/** The runtime support appended to the user's program. */
const HIT_PRELUDE = String.raw`
#[allow(improper_ctypes, dead_code, non_snake_case)]
mod __codebro_debug {
    #[repr(C)]
    pub struct MiriFrame {
        pub name_len: usize,
        pub filename_len: usize,
        pub lineno: u32,
        pub colno: u32,
        pub fn_ptr: *mut core::ffi::c_void,
    }

    extern "Rust" {
        fn miri_backtrace_size(flags: u64) -> usize;
        fn miri_get_backtrace(flags: u64, buf: *mut *mut ());
        fn miri_resolve_frame(frame: *mut (), flags: u64) -> MiriFrame;
        fn miri_resolve_frame_names(
            ptr: *mut (),
            flags: u64,
            name_buf: *mut u8,
            filename_buf: *mut u8,
        );
        fn miri_write_to_stdout(bytes: &[u8]);
    }

    pub fn write(text: &str) {
        unsafe { miri_write_to_stdout(text.as_bytes()) };
    }

    /// A Rust string literal for 'text' (JSON escaping).
    pub fn json(text: &str) -> String {
        let mut out = String::from("\"");
        for ch in text.chars() {
            match ch {
                '"' => out.push_str("\\\""),
                '\\' => out.push_str("\\\\"),
                '\n' => out.push_str("\\n"),
                '\r' => out.push_str("\\r"),
                '\t' => out.push_str("\\t"),
                c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
                c => out.push(c),
            }
        }
        out.push('"');
        out
    }

    pub trait Inspect {
        fn inspect(&self) -> String;
    }
    impl<T: core::fmt::Debug> Inspect for &T {
        fn inspect(&self) -> String {
            format!("{:?}", self)
        }
    }

    pub trait Fallback {
        fn inspect(&self) -> String;
    }
    impl<T> Fallback for &&T {
        fn inspect(&self) -> String {
            String::from("<value has no Debug representation>")
        }
    }

    pub fn hit(file: &str, line: u32, depth: u32, locals: &[(&str, &str)]) {
        let mut payload = String::from("{\"file\":");
        payload.push_str(&json(file));
        payload.push_str(",\"line\":");
        payload.push_str(&line.to_string());
        payload.push_str(",\"depth\":");
        payload.push_str(&depth.to_string());
        payload.push_str(",\"locals\":[");
        for (index, (name, value)) in locals.iter().enumerate() {
            if index > 0 {
                payload.push(',');
            }
            payload.push('[');
            payload.push_str(&json(name));
            payload.push(',');
            payload.push_str(&json(value));
            payload.push(']');
        }
        payload.push_str("]}");
        write(&format!("__CODEBRO_HIT__{}\n", payload));

        let count = unsafe { miri_backtrace_size(0) };
        let mut pointers: Vec<*mut ()> = vec![core::ptr::null_mut(); count];
        unsafe { miri_get_backtrace(1, pointers.as_mut_ptr()) };
        for (index, pointer) in pointers.iter().enumerate() {
            let frame = unsafe { miri_resolve_frame(*pointer, 1) };
            let mut name = vec![0u8; frame.name_len];
            let mut filename = vec![0u8; frame.filename_len];
            unsafe {
                miri_resolve_frame_names(*pointer, 0, name.as_mut_ptr(), filename.as_mut_ptr())
            };
            write(&format!(
                "__CODEBRO_FRAME__{{\"index\":{},\"name\":{},\"file\":{},\"line\":{},\"column\":{}}}\n",
                index,
                json(&String::from_utf8_lossy(&name)),
                json(&String::from_utf8_lossy(&filename)),
                frame.lineno,
                frame.colno,
            ));
        }

        let mut command = String::new();
        let _ = std::io::stdin().read_line(&mut command);
    }
}

#[allow(unused_imports)]
use __codebro_debug::{hit as __codebro_hit, Fallback as _, Inspect as _};
`;

import { splitTopLevel } from '../../../driver';

/** Skips a quoted literal starting at `index`; returns the index after it. */
function skipQuoted(line: string, index: number, quote: string): number {
  let cursor = index + 1;
  while (cursor < line.length && line[cursor] !== quote) {
    if (line[cursor] === '\\') cursor++;
    cursor++;
  }
  return cursor + 1;
}

/** Whether the quote at `index` opens a char literal rather than a lifetime. */
function isCharLiteral(line: string, index: number): boolean {
  for (let cursor = index + 1; cursor < line.length && cursor <= index + 3; cursor++) {
    if (line[cursor] === "'") return true;
  }
  return false;
}

/** Skips a block comment; returns the index after it (or the line's end). */
function skipBlockComment(line: string, index: number, state: { inBlockComment: boolean }): number {
  const end = line.indexOf('*/', index);
  if (end < 0) return line.length;
  state.inBlockComment = false;
  return end + 2;
}

/** Strips line comments and string/chart literals so braces can be counted. */
function stripNoise(line: string, state: { inBlockComment: boolean }): string {
  let out = '';
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    const next = line[index + 1];
    if (state.inBlockComment) {
      index = skipBlockComment(line, index, state);
    } else if (char === '/' && next === '/') {
      break;
    } else if (char === '/' && next === '*') {
      state.inBlockComment = true;
      index += 2;
    } else if (char === '"') {
      index = skipQuoted(line, index, '"');
    } else if (char === "'" && isCharLiteral(line, index)) {
      index = skipQuoted(line, index, "'");
    } else {
      out += char;
      index += 1;
    }
  }
  return out;
}

/** Plain identifiers a binding pattern declares. */
function bindingNames(pattern: string): string[] {
  const clean = pattern.trim().replace(/^(mut|ref)\s+/, '');
  if (/\bself\b/.test(clean)) return ['self'];
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(clean)) return clean === '_' ? [] : [clean];
  if (clean.startsWith('(') || clean.startsWith('[')) {
    const inner = clean.slice(1, -1);
    return splitTopLevel(inner, ',').flatMap((part) => bindingNames(part));
  }
  return [];
}

/** Splits a `let` pattern from an optional type annotation. */
function letPattern(text: string): string {
  const parts = splitTopLevel(text, ':');
  return parts[0];
}

interface FunctionFrame {
  depth: number;
}

class Instrumenter {
  private readonly lines: string[];
  private readonly fileLabel: string;
  /** Lines whose snapshot is omitted (their probe still stops). */
  private readonly skipSnapshots: ReadonlySet<number>;
  private readonly probes: ProbeSite[] = [];
  private readonly output: string[] = [];
  /** Visible bindings per brace depth; index 0 is the file root. */
  private readonly scopes: { names: string[]; isFunction: boolean }[] = [
    { names: [], isFunction: false },
  ];
  private readonly functions: FunctionFrame[] = [];
  private depth = 0;
  private statementStart = true;
  private commentState = { inBlockComment: false };
  /** Set while a `fn` signature is read across lines. */
  private pendingSignature: string | null = null;
  /** Parameters of the function whose body brace comes next. */
  private awaitingParams: string[] | null = null;

  constructor(source: string, fileLabel: string, skipSnapshots: ReadonlySet<number>) {
    this.lines = source.split('\n');
    this.fileLabel = fileLabel;
    this.skipSnapshots = skipSnapshots;
  }

  run(): InstrumentedRust {
    this.lines.forEach((line, index) => this.line(line, index + 1));
    return {
      code: `${this.output.join('\n')}\n${HIT_PRELUDE}`,
      probes: this.probes,
      lineCount: this.lines.length,
    };
  }

  /* -------------------------------- scopes -------------------------------- */

  private visibleNames(): string[] {
    const names: string[] = [];
    const seen = new Set<string>();
    for (let level = this.depth; level >= 0; level--) {
      for (const name of this.scopes[level]?.names ?? []) {
        if (seen.has(name)) continue;
        seen.add(name);
        names.push(name);
      }
    }
    return names;
  }

  private declare(names: string[]): void {
    if (!names.length) return;
    const scope = this.scopes[this.depth];
    if (scope) scope.names.push(...names);
  }

  /* ------------------------------ one line -------------------------------- */

  private line(raw: string, lineNumber: number): void {
    const code = stripNoise(raw, this.commentState);
    const trimmed = code.trim();

    this.trackSignature(code);

    const probeable = this.isProbeable(trimmed);
    if (probeable && this.functions.length > 0 && this.statementStart) {
      this.probes.push({ line: lineNumber, depth: this.depth, locals: this.visibleNames() });
      const indent = raw.slice(0, raw.length - raw.trimStart().length);
      this.output.push(`${indent}${this.probeText(lineNumber)} ${raw.trimStart()}`);
    } else {
      this.output.push(raw);
    }

    this.declareLet(code);
    this.scanBraces(code);
    this.updateStatementStart(trimmed);
  }

  /** Reads a `fn` signature (possibly across lines) up to its body brace. */
  private trackSignature(code: string): void {
    if (this.pendingSignature === null) {
      const start = /\bfn\s+[A-Za-z_]/.exec(code);
      if (!start) return;
      this.pendingSignature = code.slice(start.index);
    } else {
      this.pendingSignature += ` ${code}`;
    }
    const open = this.pendingSignature.indexOf('(');
    if (open < 0) return;
    let depth = 0;
    let close = -1;
    for (let index = open; index < this.pendingSignature.length; index++) {
      const char = this.pendingSignature[index];
      if (char === '(') depth++;
      else if (char === ')') {
        depth--;
        if (depth === 0) {
          close = index;
          break;
        }
      }
    }
    if (close < 0) return;
    const params = splitTopLevel(this.pendingSignature.slice(open + 1, close), ',')
      .map((parameter) => parameter.trim())
      .filter((parameter) => parameter.length > 0)
      .flatMap((parameter) => bindingNames(parameter.split(':')[0] ?? parameter));
    if (this.pendingSignature.slice(close).includes('{')) {
      this.awaitingParams = params;
      this.pendingSignature = null;
    } else if (this.pendingSignature.slice(close).includes(';')) {
      // A declaration without a body (trait method).
      this.pendingSignature = null;
    }
  }

  /** Tracks block scopes and function bodies. */
  private scanBraces(code: string): void {
    for (const char of code) {
      if (char === '{') this.openScope();
      else if (char === '}') this.closeScope();
    }
  }

  private openScope(): void {
    this.depth += 1;
    const params = this.awaitingParams;
    this.awaitingParams = null;
    this.scopes[this.depth] = { names: params ?? [], isFunction: params !== null };
    if (params !== null) this.functions.push({ depth: this.depth });
  }

  private closeScope(): void {
    delete this.scopes[this.depth];
    if (this.functions[this.functions.length - 1]?.depth === this.depth) this.functions.pop();
    this.depth = Math.max(0, this.depth - 1);
  }

  private declareLet(code: string): void {
    const match = /^\s*let\s+(?:mut\s+)?(.+)$/.exec(code);
    if (!match) return;
    const rest = match[1];
    // The pattern ends at the initializer; a type annotation is dropped.
    const withoutInit = splitTopLevel(rest, '=')[0];
    this.declare(bindingNames(letPattern(withoutInit)));
  }

  private updateStatementStart(trimmed: string): void {
    if (!trimmed || trimmed.startsWith('//')) return;
    if (/[{};]\s*$/.test(trimmed)) {
      this.statementStart = true;
      return;
    }
    this.statementStart = false;
  }

  /* -------------------------------- probes -------------------------------- */

  private isProbeable(trimmed: string): boolean {
    if (!trimmed) return false;
    if (trimmed.startsWith('#')) return false;
    if (/^(\/\/|\/\*|\*|\)|\]|,|\.|\?|:)/.test(trimmed)) return false;
    if (/^(\}|else\b|=>|\|)/.test(trimmed)) return false;
    if (trimmed.includes('=>')) return false;
    // Struct-literal fields, labels and match-arm patterns.
    if (/^[A-Za-z_][A-Za-z0-9_]*\s*:/.test(trimmed)) return false;
    // Item declarations are not statements that run here.
    if (
      /^(pub\s+)?(fn|struct|enum|impl|trait|mod|use|type|const|static|macro_rules!)\b/.test(
        trimmed,
      )
    ) {
      return false;
    }
    if (/\bfn\s+[A-Za-z_]/.test(trimmed)) return false;
    if (/^[{}]+;?$/.test(trimmed)) return false;
    return true;
  }

  private probeText(line: number): string {
    const locals = this.skipSnapshots.has(line)
      ? ''
      : this.visibleNames()
          .map((name) => `(${JSON.stringify(name)}, (&&${name}).inspect().as_str())`)
          .join(', ');
    const hit = `__codebro_hit(${JSON.stringify(this.fileLabel)}, ${line}, ${this.depth}, `;
    return `${hit}&[${locals}]);`;
  }
}

/**
 * Instruments a Rust program for statement-level debugging.
 *
 * `fileLabel` is the source name the guest sees, so frames and probes report
 * the same file the DAP client is debugging.
 */
export function instrumentRust(
  source: string,
  fileLabel: string,
  skipSnapshots: ReadonlySet<number> = new Set(),
): InstrumentedRust {
  return new Instrumenter(source, fileLabel, skipSnapshots).run();
}
