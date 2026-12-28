---
title: Language servers (LSP)
sidebar_position: 20
---

# Language servers

Smart suggestions, hovers and errors-before-compilation come from a real
[Language Server Protocol](https://microsoft.github.io/language-server-protocol/)
server. Every server runs in a **Web Worker on a WebAssembly runtime** inside the
tab; the page exchanges LSP messages over `postMessage`. Nothing is bridged to
a host process.

## Architecture

The layering mirrors [debuggers](dap.md): a protocol client, a transport and a
per-language worker registry. Native browser speed means no VM boot, no guest
RAM and no image reads.

| Layer | File | Role |
| --- | --- | --- |
| Protocol types | `src/engine/lsp/protocol.ts` | The LSP/JSON-RPC subset codebro speaks: positions, diagnostics, completion, hover, definition, initialize capabilities |
| JSON-RPC transport | `src/engine/lsp/transport.ts` | `Content-Length` framing over a byte channel, request/response correlation, server-request replies |
| LSP client | `src/engine/lsp/client.ts` | Initialize handshake, full document sync (`didOpen`/`didChange`/`didClose`), diagnostics subscription, completion with `completionItem/resolve`, hover, definition, shutdown (`LanguageClient` is the editor's interface; `LspClient` implements it) |
| Worker transport | `src/engine/lsp/worker.ts` | Runs a server in a Web Worker over the same framing; also holds `WORKER_SERVERS`, the language-to-worker registry |
| Worker servers | `src/engine/lsp/*-worker.ts` | One entry point per runtime |
| Dispatcher | `src/engine/lsp/start.ts` | Looks up the language in `WORKER_SERVERS`, picks the document path and language id, starts the worker |
| CodeMirror glue | `src/codemirror/lsp.ts` | One lint source merging instant syntax errors with server diagnostics, completion source with cancellation, hover tooltips, go-to-definition |
| Popover | `src/codemirror/lsp-popover.ts` | Monaco-style hover/completion chrome and shared markdown renderer (`markup.ts` keeps the historical `renderMarkup` path) |
| UI | `src/components/CodePanel.tsx` | Starts a server when the language has one, pushes edits, shows the status dot, disposes on language change/unmount; supervises and retries failed starts |

## Registry contract

`WORKER_SERVERS` (`src/engine/lsp/worker.ts`) maps a `LanguageId` to a
`WorkerServerModule`: an `id` (the pool key) and `create()` to construct the
worker. A language with no entry has no server. Two small maps cover the rest:

- `LANGUAGE_IDS`: the LSP language id for `didOpen` when it differs from the
  editor language (`python3` opens as `python`).
- `DOCUMENT_FILES`: a document path when the server expects something other
  than `/work/solution.<ext>` (`/work/Main.java`, `/work/lib/solution.ex`).

Workers are pooled by `id` (JavaScript and TypeScript share one module and its
parsed lib files); an idle worker is terminated after 30s, and
`releaseWorkerServers()` frees the pool when moving to a language without a
server.

Document sync is **full**: every edit sends the whole text with a new version,
and a request superseded by a newer one is cancelled with `$/cancelRequest`.
The client advertises conservative capabilities, answers server-initiated
requests (`workspace/configuration`, `client/registerCapability`,
`window/workDoneProgress/create`, …) with valid empty replies, and supervises
the server with backoff retries. The status dot is green only while a live
client is attached; a pending retry shows the last error in its tooltip.

The BEAM servers receive the editor document like everything else. The Erlang
preview document is not a single module (harness module, solution module and
the run call), so the BEAM worker analyzes the learner's writable span for
Erlang - sent beside the document as `codebroEditable` - and shifts the
findings back into editor coordinates; the Elixir scripts compose into one
parseable buffer, so that one analyzes whole.

## Current servers

| Language | Server |
| --- | --- |
| C, C++ | wasm clangd (`clangd-worker.ts`), with compile flags and the clang sysroot |
| Python, Python3 | pyright browser build (`pyright-worker.ts`) with typeshed mounted |
| Go | `go/parser` + `go/types` front end compiled to wasm |
| Rust | rust-analyzer subset on wasm32-wasip1 (`rust/`) |
| TypeScript, JavaScript | TypeScript language service (`ts-worker.ts`) |
| PHP | nikic/php-parser on php-wasm (`php-worker.ts`) |
| Ruby | Sorbet wasm LSP (`ruby-worker.ts`) |
| Java | javac from the TeaVM Wasm-GC toolchain (`java-worker.ts`) |
| Kotlin | K2 compiler wasm (`kotlin-worker.ts`) |
| Swift | wasm Swift frontend (`swift-worker.ts`) |
| Dart | Dart analysis server from dart-wasm (`dart-worker.ts`) |
| Elixir, Erlang | partial BEAM analyzer on AtomVM (`beam-worker.ts`) |
| Racket | codebro's analysis loop on Racket CS wasm (`racket-worker.ts`) |
| Scala | Scala 3 compiler wasm (`scala-worker.ts`) |
| C# | Roslyn on the .NET wasm runtime (`csharp-worker.ts`) |

Implementation notes:

- clangd runs with `--background-index=false --pch-storage=memory` and a mounted
  `compile_flags.txt` plus clang-wasm sysroot, so a standalone buffer resolves
  standard headers without indexing the file system.
- pyright publishes type errors and undefined names plus completion, hover and
  definition; Go uses the toolchain's own front end; Rust's `ra_ap_*` subset
  covers one in-memory buffer (no cargo, sysroot or process spawning).
- The TypeScript service runs over an in-memory file system with compiler libs
  bundled at build time (fully offline). TypeScript uses `strict`; JavaScript
  uses `checkJs` without strict and receives no TypeScript suggestion diagnostics.
- Kotlin, Scala, Swift and Java advertise stopgap completion
  (`symbol-completion.ts`: declared names, curated stdlib table, keywords),
  since their wasm toolchains report diagnostics but export no Analysis API;
  hover and definition stay unadvertised until the runtime exports them.
- Racket's bundle has no `racket-langserver`, so `racket-worker.ts` hosts
  `racket-lsp.rkt`: read/expansion errors with locations, a conservative
  unbound-identifier pass, namespace completions and document definitions.

## Editor popovers

`src/codemirror/lsp-popover.ts` provides one Monaco-style surface for hover
bodies, completion info and diagnostics. `renderLspMarkup` builds DOM without
`innerHTML` (headings, lists, inline code, emphasis, links and fenced code);
fences are highlighted with a local VS Code Dark+ `HighlightStyle` using
CodeMirror language aliases for every language in `LanguageId`. Only absolute
`http`, `https` and `mailto` links are clickable, opened with
`noopener noreferrer`. One linter merges editor syntax errors with server
diagnostics (server wins on overlap), so syntax errors appear before a server
is online.

## Adding a language server

1. Build or fetch the wasm runtime (`npm run fetch:wasm`, `npm run fetch:dart`,
   …; see `scripts/wasm-assets.json`).
2. Write a `*-worker.ts` entry point speaking the worker-server protocol
   (`worker-server.ts`) and hosting the server.
3. Register it in `WORKER_SERVERS` (`src/engine/lsp/worker.ts`); add
   `LANGUAGE_IDS` or `DOCUMENT_FILES` entries if needed.
4. Prove it with an `e2e/lsp-wasm-<lang>.spec.ts` covering diagnostics,
   completion, hover and definition where the server implements them.

## Verification

`e2e/lsp-wasm-*.spec.ts` starts each server through `startLanguageServer` (the
same entry point the editor uses) and asserts that no `/vm/` asset was fetched
and that the boot timeline stayed empty. `e2e/lsp.spec.ts` runs the hover matrix
(`CODEBRO_E2E_LSP=javascript,typescript` narrows it), and `e2e/lsp-ui.spec.ts`
covers diagnostics, syntax-error ordering and worker reuse across a JavaScript
to TypeScript switch. See [Verification](../developer/verification.md) for how
to run the suite.
