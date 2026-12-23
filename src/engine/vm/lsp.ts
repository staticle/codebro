/**
 * Language servers that run inside the unkernel guest and speak LSP over
 * stdio, plus the registry the editor asks for one.
 *
 * A spec is declarative: which Debian packages the fat VM image must contain,
 * the command and arguments, the LSP language id, optional initialization
 * options and an optional prepare step that scaffolds the project
 * (compile_flags.txt, go.mod, tsconfig.json, ...) before the server starts. The
 * transport in `engine/lsp/vm.ts` does the rest. Nothing is installed at
 * runtime: the image is built with every package of the apt mirror.
 */
import type { LanguageId } from '../../types';

/** One program run in the guest, with the environment and stdin it needs. */
export interface GuestCommand {
  command: string;
  args: string[];
  env?: Record<string, string>;
  /** Text piped to the command's stdin, e.g. a config file written into the guest. */
  input?: string;
}

export interface LspServerSpec {
  /** Debian packages the VM image must contain for the server and its runtime. */
  packages: string[];
  /**
   * Program started in the guest; it speaks LSP on stdin/stdout. Absent for a
   * worker-only language, which has no in-guest server to fall back to.
   */
  command?: string;
  /** Arguments for the server; a function receives the source path in /work. */
  args: string[] | ((file: string) => string[]);
  /**
   * Guest paths the server loads besides its command, such as a vendored
   * snapshot or the SDK tree its command does not imply. The image build
   * checks each one exists, so a stale package revision that still ships the
   * command cannot produce an image whose server fails at spawn.
   */
  assets?: string[];
  /**
   * Guest path of the open document, when the server expects it somewhere
   * other than /work/solution.<ext> (a Mix project only compiles lib/).
   */
  file?: string;
  /**
   * Guest path of the workspace root, when the document is not directly in it
   * (the root defaults to the document's directory).
   */
  root?: string;
  /** Extra environment for the server, and for the prepare step if any. */
  env?: Record<string, string>;
  /** Sent as `initializationOptions` with `initialize`. */
  initializationOptions?: unknown;
  /** LSP language id used in didOpen, e.g. 'c', 'cpp', 'python'. */
  languageId: string;
  /**
   * Where the server runs. `worker` starts a browser-native server (the
   * TypeScript language service) with no guest; the command and packages stay
   * as the in-guest fallback when the worker cannot start. Default: the guest.
   */
  runtime?: 'worker';
  /**
   * Optional step run in the guest once the source is written and before the
   * server starts, e.g. writing compile_flags.txt. Returns one command or
   * several, run in order.
   */
  prepare?(file: string, code: string): GuestCommand | GuestCommand[];
}

/** The directory of a guest path. */
function guestDir(file: string): string {
  const slash = file.lastIndexOf('/');
  return slash > 0 ? file.slice(0, slash) : '/work';
}

/** Writes `text` to `path` in the guest through the prepare step. */
function writeFile(path: string, text: string): GuestCommand {
  return {
    command: 'sh',
    args: ['-c', `cat > '${path}'`],
    input: text,
  };
}

/**
 * clangd reads compile flags from compile_flags.txt in the source directory.
 * The file has to exist before the server starts, so it is part of prepare.
 */
function compileFlags(file: string, standard: 'c17' | 'c++17'): GuestCommand {
  return writeFile(`${guestDir(file)}/compile_flags.txt`, `-std=${standard}\n`);
}

/**
 * Shared clangd settings. The guest is an emulated CPU: background indexing
 * would walk the whole root file system for one open buffer, and a memory PCH
 * avoids leaving large preamble files on the persistent data disk.
 */
const clangd: Pick<LspServerSpec, 'packages' | 'command' | 'args'> = {
  packages: ['clangd', 'libc6-dev'],
  command: 'clangd',
  args: ['--log=error', '--background-index=false', '--pch-storage=memory'],
};

const c: LspServerSpec = {
  ...clangd,
  runtime: 'worker',
  languageId: 'c',
  prepare: (file) => compileFlags(file, 'c17'),
};

const cpp: LspServerSpec = {
  // g++ provides the libstdc++ headers clangd needs to parse the C++ starters.
  ...clangd,
  packages: [...clangd.packages, 'g++'],
  runtime: 'worker',
  languageId: 'cpp',
  prepare: (file) => compileFlags(file, 'c++17'),
};

/**
 * pylsp (python-lsp-server). jedi, its completion and hover engine, is a hard
 * dependency of the Debian package; pyflakes is only a suggestion, so it is
 * listed explicitly to get real error diagnostics for the open buffer. The
 * guest's HOME is writable, so the server needs no cache or config scaffolding.
 */
const python: LspServerSpec = {
  // Pyright runs in a Web Worker (engine/lsp/pyright-worker.ts); pylsp in the
  // guest is the fallback when the worker cannot start.
  runtime: 'worker',
  packages: ['python3-pylsp', 'python3-pyflakes'],
  command: 'pylsp',
  args: [],
  languageId: 'python',
};

/**
 * gopls resolves a file through its enclosing Go module, so prepare writes a
 * minimal go.mod for the single open buffer. The guest has no internet: pin the
 * installed toolchain (GOTOOLCHAIN=local) and turn the module proxy off so a
 * missing dependency fails fast instead of waiting on a download. gopls's `go`
 * calls keep their build cache under the guest home, which lives on the
 * persistent data disk and is therefore warm across sessions.
 */
const go: LspServerSpec = {
  // The Go front end runs in a Web Worker (engine/lsp/go-worker.ts);
  // gopls in the guest is the fallback when the worker cannot start.
  runtime: 'worker',
  packages: ['gopls', 'golang-go'],
  command: 'gopls',
  args: [],
  env: {
    GOTOOLCHAIN: 'local',
    GOPROXY: 'off',
  },
  languageId: 'go',
  prepare: (file) => writeFile(`${guestDir(file)}/go.mod`, 'module codebro\n\ngo 1.21\n'),
};

/**
 * rust-analyzer resolves a file through a cargo project or a rust-project.json.
 * The guest has no cargo and no network, so prepare writes the project file for
 * the single open buffer: one crate rooted at the source, no dependencies.
 * rustc supplies the toolchain cfgs and the `/usr` sysroot. `rust-analyzer.toml`
 * turns on the experimental native diagnostics, which are what report type
 * mismatches without a `cargo check`; CARGO_NET_OFFLINE keeps any cargo call
 * rust-analyzer makes from waiting on a download in the offline guest.
 */
const rust: LspServerSpec = {
  // The rust-analyzer subset runs in a Web Worker (engine/lsp/rust-worker.ts);
  // rust-analyzer in the guest is the fallback when the worker cannot start.
  runtime: 'worker',
  packages: ['rust-analyzer', 'rustc'],
  command: 'rust-analyzer',
  args: [],
  env: {
    CARGO_NET_OFFLINE: 'true',
  },
  languageId: 'rust',
  prepare: (file) => [
    writeFile(
      `${guestDir(file)}/rust-project.json`,
      `${JSON.stringify(
        {
          sysroot: '/usr',
          crates: [
            {
              root_module: file,
              edition: '2021',
              deps: [],
              is_workspace_member: true,
              display_name: 'solution',
            },
          ],
        },
        null,
        2,
      )}\n`,
    ),
    writeFile(
      `${guestDir(file)}/rust-analyzer.toml`,
      '[diagnostics.experimental]\nenable = true\n',
    ),
  ],
};

/**
 * tsgo, the native (Go) TypeScript compiler's language server. tsserver runs
 * V8's own JIT inside the emulated guest, so its first diagnostic took
 * minutes; tsgo is a static binary that reads the same tsconfig and answers in
 * seconds. Its `lib/*.d.ts` sit next to the executable, which is where it
 * looks for them.
 *
 * TypeScript and JavaScript do not share a config: the server uses the
 * nearest one for the open buffer, and strict TypeScript checking is noise in
 * a plain JS buffer. TypeScript gets `tsconfig.json` with `strict`;
 * JavaScript gets `jsconfig.json` with `checkJs` but no strict. Each prepare
 * removes the other file, so a config left by a previous session cannot
 * shadow the one for this language.
 */
const TSCONFIG = JSON.stringify(
  {
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      strict: true,
      allowJs: true,
      checkJs: true,
      noEmit: true,
    },
  },
  null,
  2,
);

const JSCONFIG = JSON.stringify(
  {
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      strict: false,
      allowJs: true,
      checkJs: true,
      noEmit: true,
    },
  },
  null,
  2,
);

/** Writes this language's config and drops the other language's stale one. */
function prepareTsConfig(file: string): GuestCommand[] {
  const dir = guestDir(file);
  const javascript = file.endsWith('.js');
  const config = javascript ? 'jsconfig.json' : 'tsconfig.json';
  const stale = javascript ? 'tsconfig.json' : 'jsconfig.json';
  return [
    writeFile(`${dir}/${config}`, `${javascript ? JSCONFIG : TSCONFIG}\n`),
    { command: 'rm', args: ['-f', `${dir}/${stale}`] },
  ];
}

const typescript: LspServerSpec = {
  // The TypeScript service runs in a Web Worker (engine/lsp/ts-worker.ts);
  // tsgo in the guest is the fallback when the worker cannot start.
  runtime: 'worker',
  packages: ['codebro-tsgo'],
  command: '/opt/tsgo/lib/tsgo',
  args: ['--lsp', '--stdio'],
  languageId: 'typescript',
  prepare: prepareTsConfig,
};

/** The same server; its jsconfig enables checkJs without TypeScript strictness. */
const javascript: LspServerSpec = {
  ...typescript,
  languageId: 'javascript',
};

/**
 * phpactor is a PHP language server distributed as a self-contained phar.
 * Debian trixie has no PHP language server package, so the phar is vendored as
 * codebro-phpactor (`scripts/phpactor.json`); php-cli supplies the interpreter
 * (posix, tokenizer and phar come from php-common), php-mbstring and php-xml
 * the extensions it loads. The guest is an emulated CPU, so diagnostics run
 * in-process: the default outsourced mode boots a second phpactor for every
 * analysis and its five second deadline is too tight here. The server keeps
 * its index and logs in the guest home on the persistent data disk.
 */
const php: LspServerSpec = {
  // The php-parser analyzer runs in a Web Worker on the shipped php-wasm
  // (engine/lsp/php-worker.ts); phpactor in the guest is the fallback.
  runtime: 'worker',
  packages: ['php-cli', 'php-mbstring', 'php-xml', 'codebro-phpactor'],
  command: '/opt/phpactor/bin/phpactor',
  args: ['language-server'],
  initializationOptions: {
    'language_server.diagnostic_outsource': false,
  },
  languageId: 'php',
};

/**
 * Solargraph is a pure Ruby language server, and Debian packages no Ruby LSP
 * server. `codebro-solargraph` is vendored from pinned gems
 * (`scripts/solargraph.json` builds it with `npm run fetch:ruby-lsp`); its gem
 * home is /opt/solargraph, while the gems with compiled extensions it needs
 * (rbs, nokogiri, parser, rubocop, yard, ...) come from the apt mirror. The
 * prepare step writes .solargraph.yml: the strict typecheck reporter is what
 * publishes unresolved calls (undefined methods) as diagnostics, instead of
 * rubocop's style cops, and require_not_found reports broken requires.
 */
const ruby: LspServerSpec = {
  // Sorbet's wasm build runs in a Web Worker (engine/lsp/ruby-worker.ts);
  // Solargraph in the guest stays the fallback.
  runtime: 'worker',
  packages: [
    'ruby',
    'rubocop',
    'yard',
    'ruby-kramdown',
    'ruby-kramdown-parser-gfm',
    'ruby-whitequark-parser',
    'ruby-reverse-markdown',
    'ruby-thor',
    'ruby-tilt',
    'ruby-diff-lcs',
    'codebro-solargraph',
  ],
  command: '/opt/solargraph/bin/solargraph',
  args: ['stdio'],
  env: {
    GEM_HOME: '/opt/solargraph',
  },
  languageId: 'ruby',
  prepare: (file) =>
    writeFile(
      `${guestDir(file)}/.solargraph.yml`,
      ['reporters:', '  - typecheck:strict', '  - require_not_found', ''].join('\n'),
    ),
};

/**
 * sourcekit-lsp ships with the Swift toolchain the image already installs for
 * the debugger. It derives a file's compiler arguments from a JSON compilation
 * database in the workspace root, so prepare writes one for the single open
 * buffer; without a build system it has nothing to compile against. The index
 * it builds lives on the persistent data disk under the guest home.
 */
const swift: LspServerSpec = {
  // The wasm frontend answers diagnostics in a worker (engine/lsp/swift-worker.ts);
  // sourcekit-lsp in the guest stays the fallback for the full feature set.
  runtime: 'worker',
  packages: ['swiftlang'],
  command: '/usr/bin/sourcekit-lsp',
  args: [],
  languageId: 'swift',
  prepare: (file) => {
    const database = [
      {
        directory: guestDir(file),
        file,
        command: `swiftc -g -Onone ${file}`,
      },
    ];
    return writeFile(`${guestDir(file)}/compile_commands.json`, `${JSON.stringify(database, null, 2)}\n`);
  },
};

/**
 * The Dart SDK's analysis server, run from the LSP snapshot with the VM the
 * debugger already uses. The server derives the SDK root from the running
 * executable, so lib/ is what resolves dart:core and friends. No pubspec is
 * written: a standalone file is analyzed against the SDK alone, which is
 * enough for diagnostics and completion of the standard library.
 */
const dart: LspServerSpec = {
  // The Dart SDK analysis server is inside the dart-wasm worker the fast Dart
  // runner already ships (engine/lsp/dart-worker.ts); no guest is needed.
  runtime: 'worker',
  packages: ['codebro-dart-sdk'],
  command: '/opt/dart-sdk/bin/dartvm',
  args: ['/opt/dart-sdk/bin/snapshots/analysis_server.dart.snapshot', '--lsp'],
  assets: ['/opt/dart-sdk/bin/snapshots/analysis_server.dart.snapshot', '/opt/dart-sdk/lib'],
  languageId: 'dart',
};

/**
 * java-language-server is javac-based and has no OSGi workspace: it boots about
 * three times faster than Eclipse JDT LS in the emulated guest and reports the
 * same compiler errors. It resolves classes and methods by file name, so the
 * buffer opens as `Main.java` to match the generated driver's public class
 * (the starter's `Solution` is package-private and may share the file); the
 * heap is capped because the guest has ~2 GB of RAM.
 */
const java: LspServerSpec = {
  // javac runs in a worker from the fast engine's wasm toolchain
  // (engine/lsp/java-worker.ts); the guest server stays the fallback.
  runtime: 'worker',
  packages: ['openjdk-21-jdk-headless', 'codebro-java-ls'],
  command: '/opt/java-language-server/bin/java-language-server',
  args: [],
  env: { JAVA_HOME: '/usr/lib/jvm/java-21-openjdk-arm64' },
  languageId: 'java',
  file: '/work/Main.java',
};

/**
 * kotlin-language-server embeds the Kotlin compiler, so diagnostics and
 * completion work without Gradle; the guest has no build tool for a single
 * open buffer. Its classpath resolver looks for a `kls-classpath` script in the
 * project root, which prepare writes with the bundled stdlib, so the buffer is
 * analyzed against the standard library. Java 21 runs it.
 */
const kotlin: LspServerSpec = {
  // The K2 compiler image runs in a Web Worker (engine/lsp/kotlin-worker.ts);
  // kotlin-language-server in the guest is the full-parity fallback.
  runtime: 'worker',
  packages: ['openjdk-21-jdk-headless', 'codebro-kotlin-lsp'],
  command: '/opt/kotlin-language-server/bin/kotlin-language-server',
  args: [],
  env: { JAVA_HOME: '/usr/lib/jvm/java-21-openjdk-arm64' },
  languageId: 'kotlin',
  prepare: (file) => ({
    command: 'sh',
    args: [
      '-c',
      `cat > '${guestDir(file)}/kls-classpath' && chmod +x '${guestDir(file)}/kls-classpath'`,
    ],
    input: '#!/bin/sh\necho /opt/kotlin-language-server/lib/kotlin-stdlib-2.1.0.jar\n',
  }),
};

/**
 * Next LS is a self-contained Elixir language server: the release bundles the
 * Erlang runtime it was built with, so it starts without the guest's Elixir
 * installation. It treats /work, the folder the client advertises, as a Mix
 * project; prepare writes a minimal mix.exs so its compiler-backed diagnostics
 * have a project to attach to. The guest's Elixir 1.18 supplies `mix`.
 */
const elixir: LspServerSpec = {
  runtime: 'worker',
  packages: ['codebro-next-ls', 'elixir'],
  command: '/opt/next-ls/bin/next-ls',
  // Next LS defaults to its TUI/TCP mode; --stdio is the LSP transport.
  args: ['--stdio'],
  env: {
    // Next LS asks `elixir --short-version` whether the project runs 1.17+ and,
    // when it does, ignores elixir_bin_path and starts its runtime node with
    // the system elixir. That node registers its distribution name before the
    // :elixir application creates :elixir_config, and Next LS only waits 500 ms
    // for the table - too tight on the emulated guest. The package's wrapper
    // answers 1.16.0, so Next LS uses it (via elixir_bin_path below) and it
    // starts the application before registering the name.
    PATH: '/opt/next-ls/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
  },
  initializationOptions: {
    elixir_bin_path: '/opt/next-ls/bin',
  },
  // A Mix project compiles lib/; a buffer at the project root is not indexed,
  // which leaves hover without references. The workspace root stays /work so
  // the project (and Next LS's index) covers the whole directory.
  file: '/work/lib/solution.ex',
  root: '/work',
  languageId: 'elixir',
  prepare: () =>
    writeFile(
      '/work/mix.exs',
      [
        'defmodule Solution.MixProject do',
        '  use Mix.Project',
        '',
        '  def project do',
        '    [app: :solution, version: "0.1.0", elixir: ">= 1.0.0"]',
        '  end',
        'end',
        '',
      ].join('\n'),
    ),
};

/**
 * erlang_ls is an escript over the guest's OTP 27 (the vendored package pins
 * the OTP 27 build). Its transport is TCP by default, so the launcher passes
 * -t stdio. The escript loads the edoc application at startup, which Debian
 * splits out of erlang-base into erlang-edoc. prepare writes
 * erlang_ls.config: without an OTP path the server cannot resolve the
 * standard library sources for definitions and hover.
 */
const erlang: LspServerSpec = {
  runtime: 'worker',
  packages: ['erlang-base', 'erlang-edoc', 'codebro-erlang-ls'],
  command: '/opt/erlang-ls/bin/erlang_ls',
  args: [],
  languageId: 'erlang',
  prepare: (file) => writeFile(`${guestDir(file)}/erlang_ls.config`, 'otp_path: /usr/lib/erlang\n'),
};

/**
 * Scala has no in-guest language server: Metals needs a JVM, a BSP build
 * server and a network download of the toolchain. Diagnostics come from the
 * Scala 3 compiler wasm in a Web Worker (`engine/lsp/scala-worker.ts`), so the
 * spec is worker-only and has no command to fall back to.
 */
const scala: LspServerSpec = {
  runtime: 'worker',
  packages: [],
  args: [],
  languageId: 'scala',
};

/**
 * C# runs entirely in a Web Worker (engine/lsp/csharp-worker.ts): Roslyn from
 * the .NET wasm runtime the C# runner already uses. There is no in-guest
 * server (Debian ships no .NET SDK), so the spec is worker-only.
 */
const csharp: LspServerSpec = {
  runtime: 'worker',
  packages: [],
  args: [],
  languageId: 'csharp',
};

/**
 * Racket runs in a Web Worker (engine/lsp/racket-worker.ts) on the Racket CS
 * wasm runtime the runner already ships. The bundle has no racket-langserver
 * and module compilation on it is pathological, so the worker hosts a
 * top-level analysis loop: read and expansion errors, a conservative unbound
 * pass, namespace completions and document definitions. There is no in-guest
 * server to fall back to.
 */
const racket: LspServerSpec = {
  runtime: 'worker',
  packages: [],
  args: [],
  languageId: 'racket',
};

export const LSP_SERVERS: Partial<Record<LanguageId, LspServerSpec>> = {
  c,
  cpp,
  python,
  // Both editor entries are CPython; the same server and spec serve each.
  python3: python,
  go,
  rust,
  typescript,
  javascript,
  php,
  ruby,
  java,
  kotlin,
  swift,
  dart,
  elixir,
  erlang,
  scala,
  csharp,
  racket,
};
