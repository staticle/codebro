---
title: Language servers (LSP)
sidebar_position: 20
---

# Language servers

Smart suggestions, hovers and errors-before-compilation come from a real
[Language Server Protocol](https://microsoft.github.io/language-server-protocol/)
server. Every server runs in a **Web Worker** on a WebAssembly runtime, inside the
tab. The page exchanges LSP messages over a byte channel (`postMessage` into the
worker); nothing is bridged to a host process.

## Architecture

| Layer | File | Role |
| --- | --- | --- |
| Protocol types | `src/engine/lsp/protocol.ts` | The LSP/JSON-RPC subset codebro speaks: positions, diagnostics, completion, hover, definition, initialize capabilities. |
| JSON-RPC transport | `src/engine/lsp/transport.ts` | `Content-Length` framing over a byte channel, request/response correlation, server-request replies. |
| LSP client | `src/engine/lsp/client.ts` | Initialize handshake, full document sync (`didOpen`/`didChange`/`didClose`), diagnostics subscription, `completion()` with `completionItem/resolve`, `hover()`, `definition()`, shutdown. `LanguageClient` is the interface the editor uses; `LspClient` implements it over one transport. |
| Worker transport | `src/engine/lsp/worker.ts` | Runs a server in a Web Worker over the same JSON-RPC framing; the page's transport, client and editor glue are unchanged. Also holds `WORKER_SERVERS`, the language-to-worker registry. |
| Worker servers | `src/engine/lsp/*-worker.ts` | One entry point per runtime (clangd, pyright, TypeScript, Go, Rust, Ruby, PHP, Java, Kotlin, Swift, Dart, BEAM, Racket, Scala, C#). |
| Dispatcher | `src/engine/lsp/start.ts` | Looks the language up in `WORKER_SERVERS`, picks the document path and language id, and starts the worker. |
| CodeMirror glue | `src/codemirror/lsp.ts` | One lint source merging the editor's instant syntax errors with the server's diagnostics (both dropped in the read-only generated imports and driver), completion source with request cancellation, hover tooltips, F12/Ctrl-click go-to-definition. |
| Popover component | `src/codemirror/lsp-popover.ts` | Monaco-style popover chrome plus the shared markdown renderer: headings, lists, inline code, emphasis, links and Dark+-highlighted code fences. `markup.ts` keeps the historical `renderMarkup` import path. |
| UI | `src/components/CodePanel.tsx` | Starts a server when the selected language has one, pushes edits, shows the status dot, disposes on language change/unmount. The server is supervised: a failed start is retried with backoff, and a server that exits while in use is started again. |

The layering mirrors the debugger ([debuggers](dap.md)): a protocol client, a
transport and a per-language worker registry. Native browser speed means no VM
boot, no guest RAM and no image reads.

## Registry contract

`WORKER_SERVERS` (in `src/engine/lsp/worker.ts`) maps a `LanguageId` to a
`WorkerServerModule`: an `id` (the pool key) and a `create()` that constructs the
worker. A language with no entry has no server, and the panel starts nothing.
Two small maps cover the rest:

- `LANGUAGE_IDS`: the LSP language id for `didOpen` when it differs from the
  editor language (`python3` opens as `python`).
- `DOCUMENT_FILES`: a document path when the server expects something other
  than `/work/solution.<ext>` (`/work/Main.java`, `/work/lib/solution.ex`).

Workers are pooled by `id`. JavaScript and TypeScript share one worker module
and its parsed lib files, so switching between them does not pay the module load
again; an idle worker is terminated after 30s, and `releaseWorkerServers()`
frees the pool when the panel moves to a language without a server.

The client advertises conservative capabilities (full sync, no snippets,
UTF-16 positions) and answers server-initiated requests
(`workspace/configuration`, `client/registerCapability`,
`window/workDoneProgress/create`, ...) with valid empty replies so a server
never hangs waiting on the editor.

Document sync is **full**: every edit sends the whole text with a new version.
That keeps the client small; the worker receives changes immediately. A request
superseded by a newer one is cancelled with `$/cancelRequest`; a late response
is dropped because its pending entry is gone.

The server is supervised for the life of the panel. A start that fails is
retried with backoff instead of leaving the editor without a server until the
language changes; only a language with no registered server stops the retries.
The footer dot is green only while a live client is attached; while a retry is
pending it shows the last error in its tooltip.

## Current servers

| Language | Server |
| --- | --- |
| C, C++ | wasm clangd (`clangd-worker.ts`), with compile flags and the clang sysroot |
| Python, Python3 | pyright browser build (`pyright-worker.ts`) with typeshed mounted |
| Go | Go front end (`go/`: `go/parser` + `go/types`) compiled to wasm |
| Rust | rust-analyzer subset on wasm32-wasip1 (`rust/`) |
| TypeScript, JavaScript | TypeScript language service (`ts-worker.ts`) |
| PHP | nikic/php-parser on php-wasm (`php-worker.ts`) |
| Ruby | Sorbet wasm LSP (`ruby-worker.ts`) |
| Java | javac from the TeaVM Wasm-GC toolchain (`java-worker.ts`) |
| Kotlin | K2 compiler wasm (`kotlin-worker.ts`) |
| Swift | wasm Swift frontend (`swift-worker.ts`) |
| Dart | Dart analysis server from the dart-wasm bundle (`dart-worker.ts`) |
| Elixir, Erlang | partial BEAM analyzer on AtomVM (`beam-worker.ts`) |
| Racket | codebro's analysis loop on Racket CS wasm (`racket-worker.ts`) |
| Scala | Scala 3 compiler wasm (`scala-worker.ts`) |
| C# | Roslyn on the .NET wasm runtime (`csharp-worker.ts`) |

clangd runs with `--background-index=false --pch-storage=memory`: indexing the
whole file system for one open buffer is wasted work, and a memory PCH leaves no
large preamble files behind. The document is mounted with `compile_flags.txt`
and the clang-wasm sysroot, so a standalone buffer resolves standard headers.

pyright is the browser build of the Python type checker with typeshed mounted;
it publishes type errors and undefined names, plus completion, hover and
definition.

The Go server is a small Go program using the toolchain's own front end,
compiled to wasm; the worker bridges the page's LSP messages to it. The Rust
server is a rust-analyzer subset built from the published `ra_ap_*` crates,
covering one in-memory buffer (no cargo, sysroot or process spawning).

The TypeScript service runs over an in-memory file system with the compiler and
its lib files bundled at build time, so it works offline. TypeScript is checked
with `strict`; JavaScript uses `checkJs` without strict (a plain JS buffer has no
annotations to satisfy strict's implicit-any and strict-null rules) and receives
no TypeScript suggestion diagnostics.

The Kotlin, Scala, Swift and Java servers advertise a stopgap completion: their
wasm toolchains report compiler diagnostics but export no Analysis API, so
`textDocument/completion` is answered with a syntactic pass over the open
buffer (`symbol-completion.ts`: declared names, a curated stdlib table,
keywords) that never waits for the compiler. Hover and definition stay
unadvertised until the runtime exports them.

Racket's bundle has no `racket-langserver`, so `racket-worker.ts` hosts
codebro's own analysis loop (`racket-lsp.rkt`) on the Racket CS wasm runtime:
read and expansion errors with locations, a conservative unbound-identifier
pass, namespace completions and document definitions.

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
  fence uses the tooltip's own background - a hairline border frames it - so a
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
  underline. Syntax errors keep their own `syntax` source. The hover popover
  itself carries only the server's type/signature markup.

The renderer is language-agnostic: it takes markup text and a fence alias, so
every server uses the same component. Syntax errors are underlined from the
editor's own parser even before a server is online; server diagnostics add the
semantic ones.

## Adding a language server

1. Build or fetch the wasm runtime the server needs (`npm run fetch:wasm`,
   `npm run fetch:dart`, ...; see `scripts/wasm-assets.json`).
2. Write a `*-worker.ts` entry point that speaks the worker-server protocol
   (`worker-server.ts`) and hosts the server.
3. Register it in `WORKER_SERVERS` (`src/engine/lsp/worker.ts`); add a
   `LANGUAGE_IDS` or `DOCUMENT_FILES` entry if the server needs one.
4. Prove it end to end with an `lsp-wasm-*.spec.ts`: a diagnostic, a completion,
   a hover and a definition where the server implements them. Syntax errors come
   from the editor's parser automatically; a server only needs to publish the
   semantic ones.

## Verification

There is no unit-test suite. `e2e/lsp-wasm-*.spec.ts` is the per-language
integration coverage: each spec starts the server through `startLanguageServer`
(the same entry point the editor uses), asks for diagnostics/hover/completion
and asserts that no `/vm/` asset was fetched and that the boot timeline stayed
empty. `e2e/lsp.spec.ts` runs the hover matrix for the servers that answer it,
and `e2e/lsp-ui.spec.ts` covers the real app: diagnostics appear, the parser's
syntax error shows first, and the worker is reused across a JavaScript to
TypeScript switch. `CODEBRO_E2E_LSP=javascript,typescript` narrows the
`lsp.spec.ts` matrix.

Deeper probes are still proven in a real browser:

- Vite dev server on a dedicated port; Playwright/headless Chromium.
- A persistent browser profile keeps fetched wasm runtimes between runs.
- A bounded timeout and streamed page console, so a hang is diagnosable.
- A smoke page that drives the same `startLanguageServer` and `lspExtension`
  the editor uses, with a document containing a deliberate type error:
  - a diagnostic appears as a lint underline in the CodeMirror lint state
    before anything runs;
  - `client.completion(position)` returns items at a known position;
  - `client.hover(position)` returns the symbol's type;
  - `client.definition(position)` returns a location in the open document and
    F12/Ctrl-click selects it.
- Clean up the smoke page and browser profile afterwards.
