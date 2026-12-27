# codebro

An in-browser coding-practice IDE: LeetCode-style problems, a CodeMirror 6 editor,
resizable panes, multi-language execution and VSCode-style DAP debugging. Every
language runtime, language server and debugger runs in WebAssembly inside the
browser tab — there is no backend, and your code never leaves it.

**[Try the app](https://codebro-270.netlify.app)** ·
**[Documentation](https://staticle.github.io/codebro/)** ·
**[GitHub](https://github.com/staticle/codebro)**

Developed by [Sanjampreet Singh](https://www.linkedin.com/in/sanjampreet-singh-2024a5194).

## Features

- **19 languages** on locally hosted wasm runtimes in Web Workers, with no CDN
  dependency at build or run time.
- **In-browser tooling**: DAP debug adapters and LSP language servers, all in
  workers — nothing bridged to a host process.
- **One driver SDK**: a typed schema generates every language's starter,
  entry-point signature, argument literals and test harness.
- **Problems as data**: JSON sources compile into an eager index plus one lazy
  chunk per problem; the app ships with no hardcoded problems.
- **Knowledge base**: lessons, courses, spaced repetition and DSA visualisations
  under `/learning`.
- **Static production build**: no backend calls; zustand state persists to
  localStorage.

Built with Vite, React, TypeScript, MUI, CodeMirror 6 and zustand.

## Quick start

```bash
npm install
npm run dev            # http://localhost:5173
```

The app opens on an empty workspace until problems are ingested:

```bash
npm run ingest:problems -- problems/   # compile problems/*.json into src/data/problems/
```

Wasm runtimes are committed to `public/wasm`, so a fresh checkout runs offline.
Use `npm run fetch:wasm` only to re-download or update them.

Every screen has a shareable URL: `/problemset/` lists problems (filters by
difficulty, group, company and tag), `/problems/<slug>` opens one, and
`/learning` hosts the knowledge base.

## Supported languages

C, C++, C#, Dart, Elixir, Erlang, Go, Java, JavaScript, Kotlin, PHP, Python,
Python3, Racket, Ruby, Rust, Scala, Swift and TypeScript.

Each has a wasm runtime and an LSP server; 18 have a registered wasm DAP
debugger (Scala has a proof backend that is not registered yet).

See the [supported languages matrix](https://staticle.github.io/codebro/docs/languages)
for the LSP and debugger per language, and
[Adding a language](https://staticle.github.io/codebro/docs/languages/adding-a-language)
for how to extend codebro.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run typecheck` | `tsc --noEmit` (app + e2e) |
| `npm run build` | typecheck + production build into `dist/` |
| `npm run preview` | serve the production build |
| `npm run test:e2e` | Playwright suite in a real browser |
| `npm run test:templates` | compile every generated template + driver natively in Docker |
| `npm run audit` | fallow audit on changed code |
| `npm run hooks` | install the pre-commit audit hook |

The full list — including problem ingestion, runtime fetching and LSP builds —
is in the [command reference](https://staticle.github.io/codebro/docs/getting-started/commands)
and `package.json`.

Before committing, `npm run typecheck`, `npm run build` and `npx fallow audit`
must pass. Engine and debugger changes also run `npm run test:e2e`.

## Testing

`npm run test:e2e` drives every wasm debug backend and language server end to
end through the same clients the app uses, and exercises the debugger dock
through the UI. It caches fetched runtimes in `.e2e/profile`.

```bash
npm run test:e2e -- e2e/dap-wasm-go.spec.ts   # one spec
CODEBRO_E2E_PORT=5470 npm run test:e2e       # another Vite port
npm run test:e2e:shards                      # two parallel groups
```

`npm run test:templates` is the fast pre-check for generated programs and
drivers using native toolchains in Docker. See
[Verification](https://staticle.github.io/codebro/docs/developer/verification)
for the full gate list and working rules.

## Deployment

The production build is static (`npm run build` → `dist/`). The host must:

- serve `index.html` for unknown paths (SPA fallback), so deep links work;
- send `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp` (the debug workers need
  cross-origin isolation for `SharedArrayBuffer`);
- serve `/wasm/` with `Access-Control-Allow-Origin: *`, and `.gz` files without
  `Content-Encoding: gzip` (the runtimes decompress those themselves);
- serve `sw.js` and `manifest.webmanifest` unhashed and revalidatable
  (`no-cache`): the service worker caches hashed bundles cache-first and
  navigations network-first.

`netlify.toml` configures this for the primary host. See
[Deployment](https://staticle.github.io/codebro/docs/deployment) for GitHub
Pages, Netlify and wasm runtime hosting.

## Documentation

The full documentation site lives at
[staticle.github.io/codebro](https://staticle.github.io/codebro/) (source in
[`docs/`](docs/)):

| Guide | Contents |
| --- | --- |
| [Quick start](https://staticle.github.io/codebro/docs/getting-started/quick-start) | Setup, screens and how a run works |
| [Architecture](https://staticle.github.io/codebro/docs/developer/architecture) | Code map, data flow and invariants |
| [Driver SDK](https://staticle.github.io/codebro/docs/sdk) | Type schema, stdin codec, entry points and templates |
| [Languages](https://staticle.github.io/codebro/docs/languages) | Support matrix and adding a language |
| [Problems](https://staticle.github.io/codebro/docs/problems) | JSON format, test cases and ingestion |
| [LeetCode pipeline](https://staticle.github.io/codebro/docs/problems/leetcode-pipeline) | Extraction, generation and verification |
| [Debugging](https://staticle.github.io/codebro/docs/debugging/dap) | DAP backends and LSP servers |
| [Deployment](https://staticle.github.io/codebro/docs/deployment) | Hosting and wasm runtimes |
| [Releases](https://staticle.github.io/codebro/docs/releases) | History and release process |

## Project layout

```
src/
  components/   UI shell (header, problem panel, code panel, test panel, debug dock)
  codemirror/   editor setup, language modes, LSP glue, breakpoint gutter
  data/         typed problem data compiled from problems/*.json
  engine/       fast (browser workers), dap (debugger protocol),
                lsp (language servers), driver (shared SDK)
  learn/        knowledge-base domain logic
  state/        zustand store
  types.ts      shared contracts
problems/       problem JSON sources, compiled into src/data/problems/
docs/           Docusaurus docs site (source for staticle.github.io/codebro)
scripts/        runtime asset fetchers, problem ingestion, git hooks
```

## Attributions

| Resource | Use |
| --- | --- |
| <img src="docs/attributions/doocs.png" alt="doocs" width="120"> | Problem data: [doocs/leetcode](https://github.com/doocs/leetcode) |
| <img src="docs/attributions/usf.png" alt="University of San Francisco" width="120"> | DSA visualisation reference: [USF/UBC Data Structures Visualization](http://www.cs.usfca.edu/~galles/visualization) (David Galles, Yves Lucet), FreeBSD license — consulted for [parity](docs/dsa-parity.md); no code embedded |
| [LiveCodes](https://github.com/LiveCodes) | Reference for how runtimes are hosted; not embedded |

Language runtimes, language servers and debug backends are third-party wasm
builds (clang-wasm, Pyodide, TeaVM, php-wasm, ruby.wasm, Miri, Yaegi, Sorbet,
AtomVM, Racket CS, dart-wasm, .NET wasm, and more), fetched or built into
`public/wasm` and committed. See
[Attributions](https://staticle.github.io/codebro/docs/attributions).

## License

[MIT](LICENSE) © codebro contributors.
