# Language servers

Smart suggestions, hovers and errors-before-compilation come from a real
[Language Server Protocol](https://microsoft.github.io/language-server-protocol/)
server. Most run **inside the unkernel guest**; TypeScript, JavaScript and the
Python analyzer run in **Web Workers** with no guest at all. The page only
exchanges LSP messages over a byte channel (the server's stdin/stdout, or
`postMessage` for a worker); nothing is bridged to a host process.

## Architecture

| Layer | File | Role |
| --- | --- | --- |
| Protocol types | `src/engine/lsp/protocol.ts` | The LSP/JSON-RPC subset codebro speaks: positions, diagnostics, completion, hover, definition, initialize capabilities. |
| JSON-RPC transport | `src/engine/lsp/transport.ts` | `Content-Length` framing over a byte channel, request/response correlation, server-request replies. |
| LSP client | `src/engine/lsp/client.ts` | Initialize handshake, full document sync (`didOpen`/`didChange`/`didClose`), diagnostics subscription, `completion()` with `completionItem/resolve`, `hover()`, `definition()`, shutdown. `LanguageClient` is the interface the editor uses; `LspClient` implements it over one transport. |
| In-guest transport | `src/engine/lsp/vm.ts` | Checks the server is in the VM image (cached per page), writes the source from inside the guest, runs the prepare step, spawns the server with `vm.spawn` and pumps its stdio. |
| Worker transport | `src/engine/lsp/worker.ts` | Runs a server in a Web Worker over the same JSON-RPC framing; the page's transport, client and editor glue are unchanged. Workers are pooled: JavaScript and TypeScript share one, an idle worker is freed after 30s, and the pool is released when the panel moves to a guest server. |
| TypeScript worker server | `src/engine/lsp/ts-worker.ts` | The TypeScript compiler's language service over an in-memory file system: diagnostics, completion, hover and definition at native browser speed. |
| Python worker server | `src/engine/lsp/python-worker.ts` | A conservative analyzer over the editor's Lezer parser: syntax errors, undefined names, and completion/hover/definition for names defined in the buffer, with no guest. |
| Python hybrid client | `src/engine/lsp/python.ts` | Answers from the worker immediately and starts pylsp lazily on an explicit completion (Ctrl+Space); the guest's diagnostics replace the worker's once it publishes. |
| Dispatcher | `src/engine/lsp/start.ts` | Starts the worker, hybrid or in-guest server the language needs, falling back to the guest if a worker cannot start. |
| Server registry | `src/engine/vm/lsp.ts` | `LSP_SERVERS`: per-language `LspServerSpec`. |
| CodeMirror glue | `src/codemirror/lsp.ts` | One lint source merging the editor's instant syntax errors with the server's diagnostics (both dropped in the read-only generated imports and driver), completion source with request cancellation, hover tooltips, F12/Ctrl-click go-to-definition. |
| Popover component | `src/codemirror/lsp-popover.ts` | Monaco-style popover chrome plus the shared markdown renderer: headings, lists, inline code, emphasis, links and Dark+-highlighted code fences. `markup.ts` keeps the historical `renderMarkup` import path. |
| UI | `src/components/CodePanel.tsx` | Starts a server when the selected language has one, pushes edits, shows the status dot, disposes on language change/unmount. Supervises the server: a start that failed (the guest was still booting, another tab held the data disk) is retried with backoff, and a server that exits while in use is started again, so the editor starts responding as soon as the VM is online. |

The layering mirrors the debugger (`docs/debuggers.md`): a protocol client, a
transport and a declarative per-language registry. TypeScript and JavaScript
run in a Web Worker with no guest at all (`runtime: 'worker'` in the spec),
which is the fast path: native browser speed, no VM boot, no guest RAM and no
image reads. Python is a hybrid: its worker analyzer answers diagnostics and
local features immediately, and the full pylsp server starts in the guest only
on an explicit completion request (Ctrl+Space), never on typing, hover or a
pointer move. Everything else runs in the guest; the guest also stays the
fallback when a worker cannot start.

## Registry contract

`LspServerSpec` (in `src/engine/vm/lsp.ts`) declares everything a server needs:

- `packages`: Debian packages the fat VM image must contain for the server and
  its runtime. Nothing is installed at runtime.
- `command` / `args`: the program that speaks LSP on stdin/stdout. `args` may
  be a function of the source path in `/work`.
- `assets`: optional guest paths the server loads besides its command (a
  vendored snapshot, an SDK tree). The image build checks each one exists, so a
  stale package revision that still ships the command cannot produce an image
  whose server fails at spawn.
- `env`: optional environment for the server and the prepare step.
- `initializationOptions`: optional `initializationOptions` sent with `initialize`.
- `file` / `root`: optional guest paths when the server expects the document or
  the workspace somewhere other than the source file's own directory (Next LS
  only compiles a Mix project's `lib/`, so it gets `/work/lib/solution.ex` in
  the `/work` project).
- `languageId`: the LSP language id used in `didOpen` (`c`, `cpp`, `python`, ...).
- `runtime`: `'worker'` for a server that runs natively in the browser (the
  TypeScript service); the command and packages stay as the guest fallback.
  Python's hybrid is not a registry runtime: its worker analyzer and lazy
  pylsp live in `src/engine/lsp/python.ts`, while the spec keeps the guest
  server and packages the image must contain.
- `prepare(file, code)`: optional in-guest scaffolding before the server starts
  (`compile_flags.txt`, `go.mod`, `tsconfig.json`, ...). Returns one
  `GuestCommand` or several, run in order; a non-zero exit fails the session.

The client advertises conservative capabilities (full sync, no snippets,
UTF-16 positions) and answers server-initiated requests
(`workspace/configuration`, `client/registerCapability`,
`window/workDoneProgress/create`, ...) with valid empty replies so a server
never hangs waiting on the editor.

Document sync is **full**: every edit sends the whole text with a new version.
That keeps the client small. In-guest servers coalesce changes (150ms) because
the emulated CPU is the bottleneck; a completion, hover or definition flushes
the pending text first, so a request never sees a stale buffer. A request
superseded by a newer one is cancelled with `$/cancelRequest`; a late response
is dropped because its pending entry is gone. Worker servers send changes
immediately.

The server is supervised for the life of the panel. A start that fails while
the guest is still booting (or because another tab holds the data-disk lock, or
because the image is momentarily unavailable) is retried with backoff instead of
leaving the editor without a server until the language changes; only
deterministic failures (the browser cannot run the VM, the assets are not
served, the server is missing from the image) stop the retries. The in-guest
transport watches both the server process and the kernel, so a server that
exits - or a guest that dies - closes the client and the panel starts a new one
in a fresh guest. The Python hybrid is supervised by its worker: if the worker
dies the panel restarts the hybrid, while a lazily started pylsp that exits only
falls back to the worker's diagnostics and is started again on the next explicit
completion. The footer dot is green only while a live client is attached; while a
retry is pending it shows the last error in its tooltip.

The guest boots the SMP kernel with half the device's threads, from two to four, when
the page is cross-origin isolated and the kernel runs in a worker, so the
server's indexing and a run or debug do not time-slice one emulated CPU.
`VITE_VM_CPUS=1` pins the single-CPU baseline; the inline fallback stays at one
CPU because a page's main thread may not start CPU threads.

The guest gets unkernel's device-aware RAM size: 2 GiB on a desktop, less on a
phone. Linux fills free memory with page cache as the server reads its own
files, and WASM memory never shrinks, so the size is the tab's high-water mark;
`VITE_VM_RAM` overrides it in MiB (1536 still runs every server, with less
page cache to spare).

## Current servers

Every guest server below ships inside the fat VM image. `scripts/build-vm-image.mjs`
reads this registry, refuses to build when a server's packages are missing from
the apt mirror, and verifies each `command` exists in the finished image, so an
LSP can never silently be absent at runtime.

| Language | Server | Packages |
| --- | --- | --- |
| C | clangd | `clangd`, `libc6-dev` |
| C++ | clangd | `clangd`, `libc6-dev`, `g++` (libstdc++ headers) |
| Python | worker analyzer + pylsp on demand | `python3-pylsp`, `python3-pyflakes` (guest features) |
| Go | gopls | `gopls`, `golang-go` |
| Rust | rust-analyzer | `rust-analyzer`, `rustc` |
| TypeScript | TypeScript language service (Web Worker) | `codebro-tsgo` (guest fallback) |
| JavaScript | TypeScript language service (Web Worker) | `codebro-tsgo` (guest fallback) |
| PHP | phpactor | `php-cli`, `php-mbstring`, `php-xml`, `codebro-phpactor` (vendored phar) |
| Ruby | solargraph | `ruby`, `rubocop`, `yard`, `ruby-kramdown`, `ruby-kramdown-parser-gfm`, `ruby-whitequark-parser`, `ruby-reverse-markdown`, `ruby-thor`, `ruby-tilt`, `ruby-diff-lcs`, `codebro-solargraph` (vendored gems) |
| Java | java-language-server | `openjdk-21-jdk-headless`, `codebro-java-ls` (source build) |
| Kotlin | kotlin-language-server | `openjdk-21-jdk-headless`, `codebro-kotlin-lsp` (vendored zip) |
| Swift | sourcekit-lsp | `swiftlang` (the toolchain the debugger already needs) |
| Dart | Dart analysis server | `codebro-dart-sdk` (the SDK the debugger already needs) |
| Elixir | Next LS | `elixir` (mix), `codebro-next-ls` (vendored self-contained binary) |
| Erlang | erlang_ls | `erlang-base`, `erlang-edoc` (the escript loads it), `codebro-erlang-ls` (vendored escript) |
| Racket | analysis loop (Web Worker) | none (no guest server) |

clangd runs with `--background-index=false --pch-storage=memory`: the guest is
an emulated CPU, so indexing the whole root file system for one open buffer is
wasted work, and a memory PCH leaves no large preamble files on the data disk.
The prepare step writes `compile_flags.txt` with `-std=c17` (C) or `-std=c++17`
(C++).

pylsp (python-lsp-server) uses jedi, a hard dependency of the Debian package,
for completion and hover. pyflakes is only a Debian *suggestion*, so the spec
lists it explicitly: it is what publishes semantic diagnostics (undefined
names, unused imports) for the open buffer. Both `python` and `python3` editor
entries share the spec; no prepare step is needed because the guest's HOME is
writable for the server's caches.

The editor does not start pylsp for diagnostics. `python-worker.ts` parses the
buffer with the same Lezer grammar the editor highlights with and publishes
syntax errors plus a conservative, file-global undefined-name analysis: a name
is reported only when it is defined nowhere in the buffer and is not a Python
builtin, so a function-local definition never produces a false positive (the
trade-off is that use-before-definition is not reported). It also answers
completion (buffer names, builtins and keywords), hover (the definition line)
and definition (the first definition of the name in the buffer).

`python.ts` wraps that worker in a hybrid client: diagnostics come from the
worker immediately, and the first completion, hover or definition starts pylsp
in the background. Until the guest server is ready, the worker answers those
requests; once pylsp publishes, its diagnostics replace the worker's. If pylsp
exits, the worker's diagnostics return and a later feature request starts it
again; a deterministic failure (no VM support, missing image) disables the
guest half and leaves the analyzer running. The guest pylsp keeps jedi for
stdlib and package completion/hover and pyflakes for the semantic diagnostics
the analyzer does not attempt.

gopls runs with no arguments (its default is the stdio server) and its prepare
step writes a minimal `go.mod` (`module codebro`) next to the source, because
gopls resolves a file through its enclosing module. The guest is offline, so
the spec pins `GOTOOLCHAIN=local` and `GOPROXY=off`; gopls's `go` calls keep
their build cache in the guest home on the persistent data disk.

rust-analyzer has no cargo project to load in the guest, so prepare writes a
`rust-project.json` with one crate rooted at the open buffer (no dependencies)
and `sysroot: /usr`; `rustc` supplies the toolchain cfgs. `rust-analyzer.toml`
enables the experimental native diagnostics: they are what report type
mismatches for the open buffer without a `cargo check` (the trade-off is that
experimental diagnostics can have false positives). `CARGO_NET_OFFLINE=true`
keeps any cargo call it makes from waiting on a download, and the server's
caches live in the writable guest home. The standard library sources
(`rust-src`) are deliberately not installed: stitching them into the crate
graph makes requests on the emulated guest exceed the client's timeout.

TypeScript and JavaScript run in a Web Worker by default: `ts-worker.ts` hosts
the TypeScript compiler's language service over an in-memory file system, so
diagnostics, completion, hover and definition come back at native browser speed
with no VM boot, guest RAM or image reads. The compiler and the
`lib.es2022.full` reference closure (63 files, ~2.3 MiB) are bundled into the
worker chunk at build time, so it works offline and needs no fetch step; the
service sets `skipLibCheck`, keeps the lib versions stable across keystrokes and
shares one document registry. The worker is pooled: a JavaScript to TypeScript
switch reuses the loaded compiler and its parsed libs, and the pool is released
when the panel moves to a guest server. The registry's tsgo entry is the
fallback for a browser where the worker cannot start: tsgo is the native (Go)
compiler's server, vendored from its pinned npm tarball as `codebro-tsgo`
(`scripts/tsgo.json`) under `/opt/tsgo`. It replaced Node's tsserver, which ran
V8's own JIT inside the emulated guest and took minutes to publish a first
diagnostic. TypeScript is checked with `strict`; JavaScript uses `checkJs`
without strict (a plain JS buffer has no annotations to satisfy strict's
implicit-any and strict-null rules) and receives no TypeScript suggestion
diagnostics. The prepare step writes `tsconfig.json` for TypeScript or
`jsconfig.json` for JavaScript and removes the other, since the server uses the
nearest config for the open buffer.

phpactor is a self-contained PHP phar, so its vendored package is the phar plus
a launcher instead of a node tree: `scripts/fetch-phpactor.mjs` reads
`scripts/phpactor.json` (the upstream release URL and its sha256), verifies the
download, stages it under `/opt/phpactor` and packs `codebro-phpactor` into the
mirror. `php-cli` supplies the interpreter (posix, tokenizer and phar live in
`php-common`), `php-mbstring` and `php-xml` the extensions phpactor loads. The
spec runs diagnostics in-process
(`language_server.diagnostic_outsource: false`): the default outsourced mode
starts a second phpactor for every analysis and its five second deadline is too
tight on the emulated guest. The index and logs stay in the guest home on the
persistent data disk, and no prepare step is needed: phpactor resolves the
single open buffer from the workspace root.

Debian packages no Ruby language server either, so solargraph is vendored the
same way from RubyGems: `scripts/fetch-gem-lsp.mjs` reads
`scripts/solargraph.json` (every `.gem` pinned by URL and sha256), verifies the
downloads, unpacks them into a gem home under `/opt/solargraph` with generated
RubyGems specifications (runtime dependencies included) and packs
`codebro-solargraph`. The gems Debian packages for the guest (`rbs`,
`nokogiri`, `parser`, `rubocop`, `yard`, ...) are not vendored; they come from
the apt mirror. `jaro_winkler` is vendored but not compiled: it ships a pure
Ruby implementation and falls back to it when its extension is missing. The
prepare step writes `.solargraph.yml` with the strict `typecheck` reporter,
which publishes unresolved calls (undefined methods) as diagnostics for the
open buffer, plus `require_not_found` for broken requires; `GEM_HOME` points
the server at its vendored tree.

java-language-server is not in Debian and publishes no release archive, so
`scripts/fetch-java-ls.mjs` builds the pinned commit from source: it downloads
the source tarball and Maven (both checksummed), applies
`scripts/patches/java-language-server.patch` (Java 21 bytecode, null-safe hover
docs, hover on declarations) and runs `mvn package` with the host's JDK 21+.
The jar runs on the guest's JDK 21, with the same C1-only, serial-GC and
class-data-sharing launcher flags as Kotlin. The server resolves classes and
methods by file name, so the Java spec opens the buffer as `/work/Solution.java`;
a file whose name does not match the class loses method and class navigation.

kotlin-language-server embeds the Kotlin compiler and runs on the same JDK 21;
its archive is vendored the same way (`scripts/kotlin-lsp.json`). Its classpath
resolver would otherwise invoke Maven or Gradle, which the guest does not have,
so prepare writes a `kls-classpath` script that echoes the stdlib jar bundled
with the server. The launcher starts the JVM with C1-only compilation, a serial
GC and a class-data-sharing archive in the guest home: loading the compiler's
jars dominates startup on an emulated CPU, and the archive the first run writes
cuts the handshake from ~84 s to ~59 s on later starts.

sourcekit-lsp ships with the `swiftlang` toolchain the debugger already needs.
There is no SwiftPM project in the guest, so prepare writes a one-entry
`compile_commands.json`; that is what gives sourcekit-lsp the compiler
invocation it derives flags from. The sourcekitd libraries the server loads are
the reason the image keeps `libsourcekitdInProc.so` and `swift/host` (the prune
step drops the rest of the IDE stack).

The Dart analysis server is run straight from the SDK's LSP snapshot with the
`dartvm` the debugger already uses (`bin/snapshots/analysis_server.dart.snapshot
--lsp`). The server derives the SDK root from the running executable, so the
vendored SDK now includes `lib/` for `dart:core` and friends; a standalone file
is analyzed against the SDK alone. Both the snapshot and `lib/` are `assets` in
the spec, so an image built from an older SDK package fails the build instead of
spawning a server that cannot start.

Next LS is a self-contained Elixir release: it bundles the Erlang runtime it was
built with, so it does not need the guest's OTP. Its binary defaults to a TUI
and only speaks LSP with `--stdio`, which the spec passes. It wants a Mix
project, so prepare writes a minimal `mix.exs` and the guest's `elixir` package
supplies `mix`; diagnostics then come from the compiler.

erlang_ls is a single escript, vendored at the OTP 27 build (`codebro-erlang-ls`)
to match the guest's OTP. Its default transport is TCP, so the package's
launcher passes `-t stdio`, and prepare writes `erlang_ls.config` with
`otp_path: /usr/lib/erlang` so hover and definitions can read the standard
library sources. The escript loads the edoc application at startup; Debian
splits it out of `erlang-base` into `erlang-edoc`, so the spec lists it
explicitly (without it the server exits 127 before the handshake).

Racket has no in-guest server: the bundle shipped for the runner and debugger
has no `racket-langserver`, and module compilation on the wasm runtime is
pathological (a two-line module did not compile in 900 s). `racket-worker.ts`
therefore hosts codebro's own analysis loop (`racket-lsp.rkt`) on that same
runtime: each form is read and expanded top-level (never as a module), which
yields real read and macro-expansion errors with source locations, plus a
conservative `#%top` unbound-identifier pass (skipped when the buffer requires a
module or defines a macro, where it could not be sure). The same loop answers
completion from `namespace-mapped-symbols` and document definitions, hover
(document definitions, or the module a name is bound in through
`identifier-binding`) and definition (document definitions).

## Languages without a server

Two editor entries ship no language server, because none can be installed in
the offline guest at a reasonable size:

- **C#**: Debian ships no .NET SDK, and OmniSharp's mono build needs `msbuild`,
  which `mono-devel` does not provide. The self-contained OmniSharp needs the
  .NET SDK.
- **Scala**: Metals has no offline distribution; it downloads coursier, Bloop
  and the Scala toolchain on first run.

The editor shows no server for these languages; running and debugging are
unaffected.

## Popover rendering

Hover, completion and diagnostics popovers are one component in
`src/codemirror/lsp-popover.ts`, modelled on Monaco's editor widgets:

- `lspPopover()` is the component's CodeMirror extension. It carries Monaco's
  dark hover chrome: `#1e1e1e` background, `1px` `#454545` border, `6px`
  radius, drop shadow, compact padding, a bounded width/height and scrolling.
  The chrome sits on CodeMirror's hover tooltip wrapper, so the lint tooltip
  and the hover body are sections of one surface instead of two different
  colors. The same chrome styles the completion info tooltip; hover tooltips
  are plain floating widgets without an arrow, like Monaco's.
- `renderLspMarkup(value, kind)` is shared by hover bodies and completion item
  info. Markdown is turned into DOM without `innerHTML`: paragraphs, headings,
  ordered/unordered lists, inline code, emphasis and fenced code blocks.
  Plaintext is rendered as pre-wrapped text.
- Fenced code is parsed with the same CodeMirror language the editor uses
  (`languageFor` in `src/codemirror/languages.ts`) and highlighted with a local
  VS Code Dark+ `HighlightStyle`: keywords `#569cd6`, strings `#ce9178`,
  comments `#6a9955`, numbers `#b5cea8`, function names `#dcdcaa`, types
  `#4ec9b0`, variables `#9cdcfe`, and so on. The style only emits classes used
  inside popover fences, so the editor's own one-dark theme is unchanged. The
  fence uses the tooltip's own background — a hairline border frames it — so a
  highlighted snippet never reads as a darker panel.
  Fence aliases cover every language in `LanguageId` (`ts`/`tsx`, `py`, `c`,
  `h`, `cpp`/`c++`, `go`, `rs`, `rb`, `php`, `java`, `kt`, `cs`, `dart`, `scala`,
  `ex`, `erl`, `rkt`/`scheme`, `swift`, ...); unknown fences stay plain text.
- Links - markdown `[text](url)`, bare `http(s)` URLs and JSDoc
  `{@link url | text}` - become `#3794ff` anchors that underline on hover and
  open in a new tab with `noopener noreferrer`. Only absolute `http`, `https`
  and `mailto` targets are clickable; relative and `javascript:` targets fall
  back to text.
- Diagnostics are the lint tooltip's: one linter merges the editor's parser
  errors with the server's published diagnostics (the server wins where the
  ranges overlap), and the tooltip lists the hovered errors above the hover
  body, like an IDE, with a diagnostic's `codeDescription` as an action. The
  message is the server's own text, in red for errors, with no language label
  or severity stripe: the editor already names the language and colors the
  underline. Syntax errors keep their own `syntax` source. The hover popover itself carries only
  the server's type/signature markup.

The renderer is language-agnostic: it takes markup text and a fence alias, so
every server uses the same component — the worker-hosted TypeScript/JavaScript
pair, the Python worker and in-guest pylsp, and the in-VM C, C++, Go, Rust, PHP,
Ruby, Swift, Dart, Java, Kotlin, Elixir and Erlang servers. Syntax errors are
underlined from the editor's own parser even before a server is online; server
diagnostics add the semantic ones.

## Adding a language server

1. Find a Debian package that speaks LSP over stdio (for example `clangd`,
   `python3-pylsp`, `gopls`, `rust-analyzer`). If Debian has no package, vendor
   the upstream runtime as a local `.deb` instead: `scripts/fetch-npm-lsp.mjs`
   plus a manifest like `scripts/typescript-lsp.json` does this for npm servers,
   `scripts/fetch-phpactor.mjs` for the phpactor phar,
   `scripts/fetch-gem-lsp.mjs` plus `scripts/solargraph.json` for RubyGems
   servers, `scripts/fetch-archive-lsp.mjs` plus a manifest like
   `scripts/tsgo.json` for a tarball/zip/single-binary release (tsgo and the
   Dart SDK are vendored the same way), `scripts/fetch-java-ls.mjs` plus
   `scripts/java-ls.json` for a server that must be built from source, and
   `scripts/fetch-dart-sdk.mjs` vendors the Dart SDK.
2. Add its packages and dependencies to the local apt mirror: `npm run fetch:apt
   -- <packages>`. A vendored package is added by running its build script
   (`npm run fetch:tsgo`, `npm run fetch:ts-lsp`, `npm run fetch:phpactor`,
   `npm run fetch:ruby-lsp`, `npm run fetch:java-ls`,
   `npm run fetch:kotlin-lsp`, `npm run fetch:next-ls`,
   `npm run fetch:erlang-ls`), which reindexes the mirror.
3. Add one `LspServerSpec` to `LSP_SERVERS` in `src/engine/vm/lsp.ts`. Use
   `prepare` for project scaffolding the server needs to resolve the file. A
   server that can run natively in the browser (as the TypeScript service does)
   sets `runtime: 'worker'` and gets a worker implementation like
   `src/engine/lsp/ts-worker.ts`; the guest command stays as its fallback. A
   language that needs a fast local analyzer plus the full guest server can
   follow the Python hybrid (`src/engine/lsp/python.ts` + `python-worker.ts`):
   the spec stays in the registry and the dispatcher routes the language to the
   hybrid.
4. Rebuild the fat VM image (`npm run build:vm`), which installs the whole mirror
   closure and verifies every registered server command is present.
5. Prove it end-to-end in the guest (see below): a diagnostic, a completion, a
   hover and a definition. Syntax errors come from the editor's parser
   automatically; a server only needs to publish the semantic ones.
6. Add the language row to the README table.

Nothing in the transport or the client changes per language; a per-language
agent only adds an entry and its package list.

## Verification recipe

There is no unit-test suite. `e2e/lsp.spec.ts` is the per-language integration
test: it starts every registered server through `startLanguageServer` (the same
entry point the editor uses), asks for a hover over a known symbol and waits for
the first diagnostics publish. The matrix covers JavaScript and TypeScript
(the worker path, which boots no guest) plus Swift, Dart, Java, Kotlin, Elixir
and Erlang (in the guest). `CODEBRO_E2E_LSP=java,kotlin` narrows the matrix.
A failing server shows up as an empty hover plus no diagnostics, with its
startup log in the test output.

`e2e/lsp-ui.spec.ts` covers the real app. The JavaScript test proves the worker
server comes up with no guest at all (`window.__codebroVm` stays undefined); the
Python worker test proves an undefined-name diagnostic with no guest, and the
lazy-start test proves the first completion starts pylsp. The Go tests cover
supervision for in-guest servers: after either the server process is killed
(`pkill gopls`) or the guest itself is stopped, the footer must return to "LSP"
and diagnostics must come back. A syntax test proves a parser error is
underlined while the Go server is still booting. The tests use the dev-only
`window.__codebroVm` handle; production builds drop it.

Deeper probes are still proven in a real browser:

- Vite dev server on a dedicated port; Playwright/headless Chromium.
- One unkernel guest at a time, about 2 GiB of RAM. The fat VM image already
  contains every server, so nothing is installed; a persistent browser profile
  keeps the guest data disk between runs.
- A bounded timeout and streamed page console, so a hang is diagnosable.
- A smoke page that drives the same `startVmLanguageServer` and
  `lspExtension` the editor uses, with a document containing a deliberate
  type error:
  - a diagnostic appears as a lint underline in the CodeMirror lint state
    before anything runs;
  - `client.completion(position)` returns items at a known position;
  - `client.hover(position)` returns the symbol's type;
  - `client.definition(position)` returns a location in the open document and
    F12/Ctrl-click selects it.
- Clean up the smoke page, browser profile and the VM afterwards.
