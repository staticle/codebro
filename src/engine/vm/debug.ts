/**
 * Debug adapters that run inside the unkernel guest and speak DAP over stdio.
 *
 * Each entry names the Debian packages the adapter needs, the command that
 * starts it and the launch arguments for a source file materialized in /work.
 * Adding a language means adding a package set, a command and a small launch
 * body here; the transport in `engine/dap/vm.ts` does the rest.
 */
import type { LanguageId } from '../../types';
import csharpAdapter from './adapters/csharp-dap/CSharpDap.cs?raw';
import dapTransport from './adapters/dap-transport.cjs?raw';
import dartAdapter from './adapters/dart-dap.cjs?raw';
import erlangAdapter from './adapters/erlang-dap/ErlangDap.erl?raw';
import javascriptAdapter from './adapters/javascript-dap.cjs?raw';
import elixirAdapter from './adapters/elixir-dap.exs?raw';
import phpAdapter from './adapters/php-dap.cjs?raw';
import racketAdapter from './adapters/racket-dap.cjs?raw';
import racketInstrumenter from './adapters/racket-instrument.rkt?raw';
import racketRuntime from './adapters/racket-runtime.rkt?raw';
import scalaLauncher from './adapters/scala-launcher.java?raw';
import wsTransport from './adapters/ws-transport.cjs?raw';
import { JVM_CLASSES, jvmDebugAdapter, type JvmCompileStep } from './adapters/jvm-dap';

/** One program run in the guest, with the environment it needs. */
interface GuestCommand {
  command: string;
  args: string[];
  env?: Record<string, string>;
  /** Text piped to the command's stdin, e.g. a script written into the guest. */
  input?: string;
}

/** The parts of a DAP stopped event an adapter can inspect. */
interface AdapterStopInfo {
  reason: string;
  description?: string;
  hitBreakpointIds?: number[];
}

export interface DebugAdapterSpec {
  /** Debian packages providing the adapter and the language runtime. */
  packages: string[];
  /** Program started in the guest; it speaks DAP on stdin/stdout. */
  command: string;
  /** Arguments for the adapter; a function receives the source path in /work. */
  args: string[] | ((file: string) => string[]);
  /** Extra environment for the adapter, and for the prepare step if any. */
  env?: Record<string, string>;
  /**
   * Optional filter for stops the adapter reports but the user should never
   * see, e.g. a debugger's own internal stop in the dynamic loader. The
   * session resumes past them; `hitBreakpointIds` tells real breakpoint hits
   * apart from internal ones.
   */
  ignoreStop?(stop: AdapterStopInfo): boolean;
  /**
   * Optional step run in the guest once the source is written and before the
   * adapter starts, e.g. compiling the debug binary the adapter launches.
   * Returns one command or several, run in order.
   */
  prepare?(
    file: string,
    source: string,
  ): GuestCommand | GuestCommand[] | Promise<GuestCommand | GuestCommand[]>;
  /** DAP `evaluate` context for the expression box; defaults to 'repl'. */
  evaluateContext?: string;
  /** Arguments of the DAP `launch` request for a file in /work. */
  launch(file: string): Record<string, unknown>;
}

const python: DebugAdapterSpec = {
  packages: ['python3', 'python3-debugpy'],
  command: 'python3',
  args: ['-m', 'debugpy.adapter'],
  launch: (file) => ({
    program: file,
    cwd: '/work',
    justMyCode: false,
    stopOnEntry: false,
    console: 'internalConsole',
  }),
};

/** gdb's DAP interpreter, shared by the native-language debuggers. */
const gdb: Pick<DebugAdapterSpec, 'command' | 'args' | 'evaluateContext' | 'launch'> = {
  command: 'gdb',
  args: ['-q', '--interpreter=dap'],
  // gdb's 'repl' context runs the text as a gdb command, not an expression.
  evaluateContext: 'variables',
  launch: (file) => ({
    program: `${file}.out`,
    cwd: '/work',
    stopAtBeginningOfMainSubprogram: false,
  }),
};

const c: DebugAdapterSpec = {
  ...gdb,
  // libc6-dev supplies the C headers the debuggee includes; Debian's gcc only
  // recommends it, so a guest without it fails on `#include <stdio.h>`.
  packages: ['gdb', 'gcc', 'libc6-dev'],
  prepare: (file) => ({
    command: 'gcc',
    args: ['-g', '-O0', '-std=c17', '-Wall', '-o', `${file}.out`, file, '-lm'],
  }),
};

const cpp: DebugAdapterSpec = {
  ...gdb,
  packages: ['gdb', 'g++', 'libc6-dev'],
  prepare: (file) => ({
    command: 'g++',
    args: ['-g', '-O0', '-std=c++17', '-Wall', '-o', `${file}.out`, file, '-lm'],
  }),
};

const rust: DebugAdapterSpec = {
  ...gdb,
  packages: ['gdb', 'rustc'],
  prepare: (file) => ({
    command: 'rustc',
    args: ['-g', '-C', 'opt-level=0', '--edition', '2021', '-o', `${file}.out`, file],
  }),
};

/** Where Go debug binaries live; kept out of the way of the source files. */
const GO_DEBUG_DIR = '/work/.codebro';

/** The debug binary built for a source file in /work. */
function goBinary(file: string): string {
  const name = file.slice(file.lastIndexOf('/') + 1) || 'main.go';
  return `${GO_DEBUG_DIR}/${name}.debug`;
}

/**
 * Go toolchain environment. The guest home lives on the persistent data disk,
 * so the build cache survives reloads; modules are off because a single file
 * is built without a go.mod.
 */
const GO_ENV: Record<string, string> = {
  GO111MODULE: 'off',
  GOCACHE: '/home/user/.cache/go-build',
  GOPATH: '/home/user/go',
};

/**
 * `dlv dap` listens on TCP instead of speaking DAP on stdio, so the adapter is
 * a shell wrapper: start dlv on a per-session port, wait until it listens
 * (checked in /proc/net/tcp, no probe connection that dlv would see as a
 * client), then bridge stdin/stdout to it with socat. The EXIT trap kills dlv
 * when the bridge ends so a session never leaves a stale server behind.
 * dlv's own stdout and stderr go to the adapter's stderr, which the transport
 * shows in the dock console: that is where the debuggee's output lands (the
 * DAP traffic itself is on the socket, so they are free for it).
 */
const GO_DAP_WRAPPER = [
  'set -u',
  'port=$(( 20000 + ($$ % 20000) ))',
  'dlv dap --listen="127.0.0.1:$port" >&2 &',
  'dlv_pid=$!',
  "trap 'kill $dlv_pid 2>/dev/null' EXIT INT TERM HUP",
  'hex=$(printf "%04X" "$port")',
  'i=0',
  'while [ "$i" -lt 300 ]; do',
  '  grep -q ":$hex .* 0A " /proc/net/tcp 2>/dev/null && break',
  '  if ! kill -0 "$dlv_pid" 2>/dev/null; then exit 1; fi',
  '  i=$((i + 1))',
  '  sleep 0.1',
  'done',
  'if [ "$i" -ge 300 ]; then exit 1; fi',
  'socat STDIO TCP:127.0.0.1:"$port"',
].join('\n');

const go: DebugAdapterSpec = {
  packages: ['golang-go', 'delve', 'socat'],
  command: 'sh',
  args: ['-c', GO_DAP_WRAPPER],
  env: GO_ENV,
  prepare: (file) => ({
    command: 'sh',
    args: [
      '-c',
      `mkdir -p '${GO_DEBUG_DIR}' && exec go build '-gcflags=all=-N -l' -o '${goBinary(file)}' '${file}'`,
    ],
    env: GO_ENV,
  }),
  launch: (file) => ({
    mode: 'exec',
    program: goBinary(file),
    cwd: '/work',
    args: [],
    stopOnEntry: false,
  }),
};

/**
 * Ruby's `debug` gem (shipped with Debian's ruby) contains a DAP server, but
 * rdbg only speaks it over a socket: `rdbg --open` opens a UNIX socket and
 * waits for a client before running the script. This wrapper starts rdbg on a
 * per-session socket, waits until it exists, then bridges stdin/stdout to it
 * with socat. rdbg's stdin is /dev/null so only the bridge reads the DAP
 * stream; its stdout (program output and debugger messages) goes to the
 * adapter's stderr, which the dock shows in the console. The EXIT trap kills
 * rdbg when the bridge ends, so a session never leaves a stale server behind.
 */
const RUBY_DAP_WRAPPER = [
  'set -u',
  'sock="/tmp/codebro-rdbg-$$.sock"',
  'rdbg --open --sock-path="$sock" -- "$1" </dev/null 1>&2 &',
  'rdbg_pid=$!',
  "trap 'kill $rdbg_pid 2>/dev/null; rm -f \"$sock\"' EXIT INT TERM HUP",
  'i=0',
  'while [ "$i" -lt 300 ]; do',
  '  [ -S "$sock" ] && break',
  '  if ! kill -0 "$rdbg_pid" 2>/dev/null; then exit 1; fi',
  '  i=$((i + 1))',
  '  sleep 0.1',
  'done',
  'if [ "$i" -ge 300 ]; then exit 1; fi',
  'socat STDIO UNIX-CONNECT:"$sock"',
].join('\n');

const ruby: DebugAdapterSpec = {
  packages: ['ruby', 'socat'],
  command: 'sh',
  args: (file) => ['-c', RUBY_DAP_WRAPPER, 'ruby-dap', file],
  // The DAP server maps source paths to the guest's file system as-is; the
  // launch arguments make that explicit for both socket transports.
  launch: () => ({ localfs: true }),
};

/**
 * PHP's debugger is Xdebug, which speaks DBGp over a TCP socket rather than
 * DAP. codebro ships a small adapter (`adapters/php-dap.cjs`) into the guest:
 * it listens on loopback, starts php with Xdebug pointed at that port and
 * translates the dock's DAP requests into DBGp commands.
 */
const PHP_DEBUG_DIR = '/work/.codebro';
const PHP_ADAPTER = `${PHP_DEBUG_DIR}/php-dap.cjs`;

function writePhpAdapters(): GuestCommand[] {
  return [
    writeAdapterFile(PHP_DEBUG_DIR, 'dap-transport.cjs', dapTransport),
    writeAdapterFile(PHP_DEBUG_DIR, 'php-dap.cjs', phpAdapter),
  ];
}

const php: DebugAdapterSpec = {
  packages: ['php-cli', 'php-xdebug', 'nodejs'],
  command: 'node',
  args: [PHP_ADAPTER],
  prepare: () => writePhpAdapters(),
  launch: (file) => ({
    program: file,
    cwd: '/work',
    stopOnEntry: false,
  }),
};

/**
 * Node's built-in inspector is not a DAP adapter, so codebro ships its own
 * small adapter (`adapters/javascript-dap.cjs`) into the guest: it runs on the
 * guest's node, starts the solution with `node --inspect-brk` and bridges DAP
 * to the V8 inspector. The adapter is written through stdin in the prepare
 * step, so nothing has to be committed to the guest image.
 */
const JS_DEBUG_DIR = '/work/.codebro';
const JS_ADAPTER = `${JS_DEBUG_DIR}/javascript-dap.cjs`;

/** Writes one shipped adapter file into the guest's debug directory. */
function writeAdapterFile(dir: string, name: string, contents: string): GuestCommand {
  return {
    command: 'sh',
    args: ['-c', `mkdir -p '${dir}' && cat > '${dir}/${name}'`],
    input: contents,
  };
}

/**
 * Writes the JavaScript adapter and the DAP transport it shares with the other
 * shipped adapters into the guest. The TypeScript debugger reuses it too: the
 * adapter understands source maps, so node can run transpiled JavaScript while
 * breakpoints and stack frames resolve to the TypeScript.
 */
function writeJavaScriptAdapters(): GuestCommand[] {
  return [
    writeAdapterFile(JS_DEBUG_DIR, 'dap-transport.cjs', dapTransport),
    writeAdapterFile(JS_DEBUG_DIR, 'ws-transport.cjs', wsTransport),
    writeAdapterFile(JS_DEBUG_DIR, 'javascript-dap.cjs', javascriptAdapter),
  ];
}

const javascript: DebugAdapterSpec = {
  packages: ['nodejs'],
  command: 'node',
  args: [JS_ADAPTER],
  prepare: () => writeJavaScriptAdapters(),
  launch: (file) => ({
    program: file,
    cwd: '/work',
    stopOnEntry: false,
  }),
};

/** Where the JavaScript emitted for a TypeScript source is written. */
function transpiledFile(file: string): string {
  const name = file.slice(file.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '');
  return `${JS_DEBUG_DIR}/${name}.debug.js`;
}

/** Encodes text as base64 for an inline source map data URL. */
function base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/**
 * Transpiles TypeScript for the debugger with the same `typescript` package the
 * fast runner uses. Node cannot run TypeScript, so the debuggee is the emitted
 * CommonJS, carrying an inline source map with absolute sources: the adapter
 * translates breakpoints and stack frames between it and the original file.
 */
async function transpileForDebug(file: string, source: string): Promise<string> {
  const ts = await import('typescript');
  const result = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      sourceMap: true,
    },
    fileName: file,
  });
  const map = JSON.parse(
    result.sourceMapText ?? '{"version":3,"mappings":""}',
  ) as Record<string, unknown>;
  map.sources = [file];
  const encoded = base64(JSON.stringify(map));
  // TypeScript points at an external map file that is never written; replace
  // that comment with the inline map the adapter reads.
  const code = result.outputText.replace(/\/\/# sourceMappingURL=.*$/m, '');
  return `${code}\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,${encoded}\n`;
}

const typescript: DebugAdapterSpec = {
  packages: ['nodejs'],
  command: 'node',
  args: [JS_ADAPTER],
  prepare: async (file, source) => [
    ...writeJavaScriptAdapters(),
    {
      command: 'sh',
      args: ['-c', `cat > '${transpiledFile(file)}'`],
      input: await transpileForDebug(file, source),
    },
  ],
  launch: (file) => ({
    program: transpiledFile(file),
    cwd: '/work',
    stopOnEntry: false,
  }),
};

/**
 * Dart has no DAP server: the Dart VM exposes the VM service protocol
 * (JSON-RPC over a WebSocket) instead, so codebro ships a small adapter
 * (`adapters/dart-dap.cjs`) bridging DAP to it. The SDK comes from the
 * `codebro-dart-sdk` package: the official linux-arm64 SDK packed into the
 * local apt mirror by `npm run fetch:dart`, because the guest's Debian suite
 * has no Dart language SDK (its `dart` source package is the DART robotics
 * library). Only the VM, the kernel service and the VM service snapshots are
 * installed, under /opt/dart-sdk.
 */
const DART_DEBUG_DIR = '/work/.codebro';
const DART_ADAPTER = `${DART_DEBUG_DIR}/dart-dap.cjs`;
const DART_VM = '/opt/dart-sdk/bin/dartvm';

function writeDartAdapters(): GuestCommand[] {
  return [
    writeAdapterFile(DART_DEBUG_DIR, 'dap-transport.cjs', dapTransport),
    writeAdapterFile(DART_DEBUG_DIR, 'ws-transport.cjs', wsTransport),
    writeAdapterFile(DART_DEBUG_DIR, 'dart-dap.cjs', dartAdapter),
  ];
}

const dart: DebugAdapterSpec = {
  packages: ['codebro-dart-sdk', 'nodejs'],
  command: 'node',
  args: [DART_ADAPTER],
  env: { DART_VM },
  prepare: () => writeDartAdapters(),
  launch: (file) => ({
    program: file,
    cwd: '/work',
    stopOnEntry: false,
  }),
};

/**
 * Java uses codebro's JDI adapter (adapters/jvm-dap): the JDK ships the Java
 * Debug Interface, and the adapter debugs the compiled main class directly, so
 * no external DAP server is needed. `-g` keeps local variable names for the
 * Variables panel.
 */
const javaCompile = (file: string): JvmCompileStep => ({
  program: 'javac',
  args: ['-g', '-d', JVM_CLASSES, file],
});

const java: DebugAdapterSpec = jvmDebugAdapter({
  packages: ['openjdk-21-jdk-headless'],
  // The playground's document carries the generated `Main` driver; a
  // self-contained program (the e2e cases) keeps its entry point in `Solution`.
  mainClass: (file) => (file.endsWith('/Main.java') ? 'Main' : 'Solution'),
  compile: javaCompile,
});

/**
 * Kotlin compiles a file into a facade class named after it: a top-level
 * `fun main()` in `two-sum.kt` becomes `Two_sumKt.main`. The JDI adapter
 * launches that class from the self-contained jar kotlinc produces.
 */
function kotlinMainClass(file: string): string {
  const name = (file.slice(file.lastIndexOf('/') + 1) || 'solution.kt').replace(/\.[^.]+$/, '');
  const identifier = name.replace(/[^A-Za-z0-9_]/g, '_');
  return `${identifier.charAt(0).toUpperCase()}${identifier.slice(1)}Kt`;
}

const KOTLIN_DEBUG_JAR = `${JVM_CLASSES}/solution.jar`;

const kotlin: DebugAdapterSpec = jvmDebugAdapter({
  packages: ['kotlin', 'openjdk-21-jdk-headless'],
  mainClass: kotlinMainClass,
  classPath: KOTLIN_DEBUG_JAR,
  // The runtime is packaged into the jar so the debuggee only needs it.
  compile: (file) => ({
    program: 'kotlinc',
    args: [file, '-include-runtime', '-d', KOTLIN_DEBUG_JAR],
  }),
});

/** Launcher source written beside the solution and compiled with it. */
const SCALA_LAUNCHER = `${JVM_CLASSES}/CodebroMain.java`;

/**
 * Scala uses the shared JDI adapter. The Debian compiler is Scala 2.11, so
 * `-g:vars` keeps local variable names for the Variables panel. The starter is
 * an object without a main method, so a small launcher (compiled into the same
 * classes directory) calls the solution; the adapter starts that launcher.
 */
const scalaCompile = (file: string): JvmCompileStep => ({
  program: 'sh',
  args: [
    '-c',
    [
      'set -e',
      `cat > '${SCALA_LAUNCHER}' <<'CODEBRO_LAUNCHER'`,
      scalaLauncher.trimEnd(),
      'CODEBRO_LAUNCHER',
      `javac -d '${JVM_CLASSES}' '${SCALA_LAUNCHER}'`,
      `exec scalac -g:vars -d '${JVM_CLASSES}' '${file}'`,
    ].join('\n'),
  ],
});

const scala: DebugAdapterSpec = jvmDebugAdapter({
  packages: ['scala', 'default-jdk-headless'],
  // The playground's document carries the generated `__CodebroHarness`, whose
  // main runs the cases; a self-contained program (the e2e cases) has no
  // harness, so the launcher calls its solution instead.
  mainClass: (file) => (file.endsWith('/Main.scala') ? '__CodebroHarness' : 'CodebroMain'),
  classPath: `${JVM_CLASSES}:/usr/share/java/*`,
  compile: scalaCompile,
});
/**
 * Erlang's line-level interpreter (`int`, from the debugger application) is
 * the only in-guest debugger for Erlang: it interprets a module and exposes
 * breakpoints, stepping, bindings and stack frames. The wx GUI that normally
 * drives it is not needed, so the prepare step builds only its pure-Erlang
 * modules from the sources in `erlang-src` and codebro ships its own small DAP
 * adapter (`adapters/erlang-dap/ErlangDap.erl`).
 */
const ERLANG_DAP_DIR = '/home/user/.codebro/erlang-dap';
const ERLANG_DAP_EBIN = `${ERLANG_DAP_DIR}/ebin`;
/** Interpreted solution beams; rebuilt for every debug session. */
const ERLANG_DEBUG_BEAM = '/work/.codebro/erlang-dap/beam';

/**
 * Writes the adapter, compiles it when it changed, compiles the interpreter
 * once per Erlang version, then builds the solution with debug information.
 * `$1` is the source file in /work.
 */
const ERLANG_PREPARE = [
  'set -e',
  'DAP="$HOME/.codebro/erlang-dap"',
  'EBIN="$DAP/ebin"',
  'SRC="$DAP/src"',
  'mkdir -p "$EBIN" "$SRC"',
  'cat > "$SRC/erlang_dap.erl.new"',
  'if ! cmp -s "$SRC/erlang_dap.erl.new" "$SRC/erlang_dap.erl" || [ ! -f "$EBIN/erlang_dap.beam" ]; then',
  '  mv "$SRC/erlang_dap.erl.new" "$SRC/erlang_dap.erl"',
  '  erlc -o "$EBIN" "$SRC/erlang_dap.erl"',
  'fi',
  'DBG_SRC=$(ls -d /usr/lib/erlang/lib/debugger-*/src | head -n 1)',
  'MARK="$EBIN/.debugger-ok-$(basename "$DBG_SRC")"',
  'if [ ! -f "$MARK" ]; then',
  '  rm -f "$EBIN"/int.beam "$EBIN"/dbg_*.beam',
  '  for m in int dbg_debugged dbg_icmd dbg_idb dbg_ieval dbg_iload dbg_iserver dbg_istk; do',
  '    erlc -I "$DBG_SRC" -o "$EBIN" "$DBG_SRC/$m.erl"',
  '  done',
  '  touch "$MARK"',
  'fi',
  'rm -rf /work/.codebro/erlang-dap/beam',
  'mkdir -p /work/.codebro/erlang-dap/beam /work/.codebro/erlang-dap/src',
  'MOD=$(sed -n "s/^[[:space:]]*-module([[:space:]]*\\([A-Za-z0-9_]*\\).*/\\1/p" "$1" | head -n 1)',
  '[ -n "$MOD" ] || MOD=solution',
  'cp "$1" "/work/.codebro/erlang-dap/src/$MOD.erl"',
  'erlc +debug_info -o /work/.codebro/erlang-dap/beam "/work/.codebro/erlang-dap/src/$MOD.erl"',
].join('\n');

const erlang: DebugAdapterSpec = {
  packages: ['erlang-base', 'erlang-src'],
  command: 'erl',
  args: ['-noshell', '-pa', ERLANG_DAP_EBIN, '-eval', 'erlang_dap:main().'],
  prepare: (file) => ({
    command: 'sh',
    args: ['-c', ERLANG_PREPARE, 'erlang-prepare', file],
    input: erlangAdapter,
  }),
  launch: (file) => ({
    program: file,
    beamDir: ERLANG_DEBUG_BEAM,
    stopOnEntry: false,
  }),
};

/**
 * Elixir debugging uses OTP's interpreter (`:int`, shipped in
 * erlang-debugger) through codebro's small DAP adapter: it compiles the file,
 * interprets its modules and then runs the script's top-level code, so
 * breakpoints, steps, bindings and evaluation all stay in the guest.
 *
 * Debian's debugger package pulls erlang-wx, whose GTK stack wants a D-Bus
 * session bus. dbus-x11 provides one; the default provider (dbus-user-session)
 * drags in systemd-sysv, which the guest's protected init packages refuse to
 * install.
 */
const ELIXIR_DEBUG_DIR = '/work/.codebro/elixir-dap';
const ELIXIR_ADAPTER = `${ELIXIR_DEBUG_DIR}/elixir_dap.exs`;

function writeElixirAdapter(): GuestCommand {
  return {
    command: 'sh',
    args: ['-c', `mkdir -p '${ELIXIR_DEBUG_DIR}' && cat > '${ELIXIR_ADAPTER}'`],
    input: elixirAdapter,
  };
}

const elixir: DebugAdapterSpec = {
  packages: ['elixir', 'erlang-debugger', 'dbus-x11'],
  command: 'elixir',
  args: [ELIXIR_ADAPTER],
  prepare: () => writeElixirAdapter(),
  launch: (file) => ({
    program: file,
    cwd: '/work',
    stopOnEntry: false,
  }),
};

/** Where Swift debug binaries live; kept out of the way of the source files. */
const SWIFT_DEBUG_DIR = '/work/.codebro';

/** The debug binary built for a source file in /work. */
function swiftBinary(file: string): string {
  const name = file.slice(file.lastIndexOf('/') + 1) || 'main.swift';
  return `${SWIFT_DEBUG_DIR}/${name}.debug`;
}

/**
 * Debian's `swiftlang` package ships the official Swift toolchain, including
 * the Swift-enabled LLDB and its `lldb-dap` DAP adapter, so debugging needs no
 * extra package. The debuggee is compiled with full debug info and no
 * optimization so breakpoints, stepping, locals and Swift expression
 * evaluation all resolve in the guest. lldb-dap speaks DAP on stdio; the
 * internal console keeps the debuggee's output on DAP `output` events instead
 * of sharing the adapter's stdout.
 */
/**
 * Compiles the debuggee. The Clang module cache is dropped first: the
 * expression evaluator reuses it, and a cache left behind by a crashed or
 * out-of-disk session fails every evaluation with "not a valid precompiled
 * module file".
 */
function swiftPrepare(file: string): GuestCommand {
  return {
    command: 'sh',
    args: [
      '-c',
      [
        'set -e',
        `mkdir -p '${SWIFT_DEBUG_DIR}'`,
        'rm -rf "$HOME/.cache/clang/ModuleCache"',
        `exec swiftc -g -Onone -o '${swiftBinary(file)}' '${file}'`,
      ].join('\n'),
    ],
  };
}

const swift: DebugAdapterSpec = {
  // libc6-dev supplies the C startup objects and headers Swift's Linux target
  // links against; Debian's gcc only recommends it.
  packages: ['swiftlang', 'libc6-dev'],
  command: '/usr/libexec/swift/bin/lldb-dap',
  args: [],
  // lldb-dap's 'repl' context auto-detects whether input is an LLDB command or
  // an expression, and a bare variable name like `other` is mistaken for a
  // command. 'watch' always evaluates the expression.
  evaluateContext: 'watch',
  prepare: swiftPrepare,
  // Stepping over lldb's own dynamic-loader breakpoint is a ptrace single
  // step, which the guest reports as a hardware-breakpoint trap; lldb turns
  // that into a stop described as `watchpoint -1` even though no watchpoint
  // exists. It is not a user stop, so resume past it.
  ignoreStop: (stop) =>
    stop.reason === 'breakpoint' &&
    !stop.hitBreakpointIds?.length &&
    stop.description?.startsWith('watchpoint -1') === true,
  launch: (file) => ({
    program: swiftBinary(file),
    cwd: '/work',
    stopOnEntry: false,
    console: 'internalConsole',
  }),
};

/**
 * C# runs on Mono: Debian trixie has Mono in main (dotnet is not packaged),
 * and Mono ships both the soft debugger in the runtime and the
 * Mono.Debugger.Soft client library that speaks its protocol. codebro ships a
 * DAP adapter (`adapters/csharp-dap/CSharpDap.cs`) that drives that client.
 * The adapter is compiled once on the guest's persistent data disk; the
 * solution is rebuilt with debug symbols for every session.
 */
const CSHARP_DAP_DIR = '/home/user/.codebro/csharp-dap';
const CSHARP_DAP_EXE = `${CSHARP_DAP_DIR}/CSharpDap.exe`;
/** Debug build of the solution; the adapter launches it. */
const CSHARP_DEBUG_EXE = '/work/.codebro/solution.exe';

const CSHARP_PREPARE = [
  'set -e',
  'DAP="$HOME/.codebro/csharp-dap"',
  'mkdir -p "$DAP" /work/.codebro',
  'cat > "$DAP/CSharpDap.cs.new"',
  'if ! cmp -s "$DAP/CSharpDap.cs.new" "$DAP/CSharpDap.cs" || [ ! -f "$DAP/CSharpDap.exe" ]; then',
  '  mv "$DAP/CSharpDap.cs.new" "$DAP/CSharpDap.cs"',
  '  mcs -out:"$DAP/CSharpDap.exe" -r:/usr/lib/mono/4.5/Mono.Debugger.Soft.dll "$DAP/CSharpDap.cs"',
  'fi',
  'rm -f /work/.codebro/solution.exe /work/.codebro/solution.exe.mdb',
  'mcs -debug -out:/work/.codebro/solution.exe "$1"',
].join('\n');

const csharp: DebugAdapterSpec = {
  packages: ['mono-runtime', 'mono-mcs', 'libmono-debugger-soft4.0a-cil'],
  command: 'mono',
  args: [CSHARP_DAP_EXE],
  prepare: (file) => ({
    command: 'sh',
    args: ['-c', CSHARP_PREPARE, 'csharp-prepare', file],
    input: csharpAdapter,
  }),
  launch: () => ({ program: CSHARP_DEBUG_EXE, cwd: '/work', stopOnEntry: false }),
};

/**
 * Racket has no DAP server either. The adapter instruments the program with
 * racket-instrument.rkt, runs the instrumented file with `racket`, and talks
 * to the runtime prelude in racket-runtime.rkt over a loopback socket: hit
 * points, resume commands and evaluations travel there, leaving the
 * debuggee's stdout/stderr for the program's own output.
 */
const RACKET_DEBUG_DIR = '/work/.codebro';
const RACKET_ADAPTER = `${RACKET_DEBUG_DIR}/racket-dap.cjs`;

function writeRacketAdapters(): GuestCommand[] {
  return [
    writeAdapterFile(RACKET_DEBUG_DIR, 'dap-transport.cjs', dapTransport),
    writeAdapterFile(RACKET_DEBUG_DIR, 'racket-dap.cjs', racketAdapter),
    writeAdapterFile(RACKET_DEBUG_DIR, 'racket-instrument.rkt', racketInstrumenter),
    writeAdapterFile(RACKET_DEBUG_DIR, 'racket-runtime.rkt', racketRuntime),
  ];
}

const racket: DebugAdapterSpec = {
  packages: ['racket', 'nodejs'],
  command: 'node',
  args: [RACKET_ADAPTER],
  prepare: () => writeRacketAdapters(),
  launch: (file) => ({
    program: file,
    cwd: '/work',
    stopOnEntry: false,
  }),
};

export const DEBUG_ADAPTERS: Partial<Record<LanguageId, DebugAdapterSpec>> = {
  c,
  dart,
  elixir,
  csharp,
  java,
  javascript,
  cpp,
  typescript,
  kotlin,
  php,
  python,
  python3: python,
  go,
  ruby,
  racket,
  rust,
  scala,
  erlang,
  swift,
};
