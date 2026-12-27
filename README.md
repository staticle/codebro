# codebro

An in-browser coding practice IDE: a LeetCode-style problem panel, a CodeMirror 6 editor,
resizable panes, multi-language in-browser execution and VSCode-style debugging. Everything
runs in the browser - no backend, and your code never leaves the tab.

Built with Vite, React, TypeScript, MUI, CodeMirror 6 and zustand. Every language runtime,
language server and debugger runs in WebAssembly inside the tab.

**[Try it now →](https://codebro-270.netlify.app)** · **[Docs →](https://staticle.github.io/codebro/)**

## Quick start

```bash
npm install
npm run dev
```

Every screen has a shareable URL: `/problemset/` lists the problems, and
`/problems/<slug>/<tab>` opens one (for example `/problems/two-sum/description`).

Some runtimes are large and fetched on demand:

```bash
npm run fetch:wasm   # wasm runtimes -> public/wasm
```

## What runs where

Every language - C, C++, Java, Kotlin, Python, Python3, JavaScript, TypeScript, C#, Go, Rust,
Ruby, PHP, Dart, Scala, Elixir, Erlang, Racket and Swift - runs on a WebAssembly runtime in a
Web Worker, served locally from `public/wasm`. Debuggers and language servers run in workers
too; nothing runs on the host.

## Supported languages

| Language   | LSP                       | Debugger |
| ---------- | ------------------------- | -------- |
| C++        | clangd                    | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Go         | go/parser + go/types      | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Elixir     | BEAM analyzer (partial)   | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Java       | javac diagnostics + symbols | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>      |
| Kotlin     | K2 diagnostics + symbols  | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Erlang     | BEAM analyzer (partial)   | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Python3    | pyright                   | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Swift      | Swift frontend diagnostics + symbols | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg> |
| Racket     | Racket CS analysis        | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Python     | pyright                   | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Rust       | rust-analyzer subset      | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| JavaScript | TypeScript service        | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Ruby       | Sorbet                    | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| TypeScript | TypeScript service        | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| PHP        | php-parser analyzer       | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| C#         | Roslyn                    | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Dart       | Dart analysis server      | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| C          | clangd                    | <svg width="14" height="14" viewBox="0 0 24 24" fill="#188038" aria-label="supported"><path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>        |
| Scala      | Scala 3 diagnostics + symbols | —      |

Rows follow the editor dropdown; the debugger column is the wasm DAP registry (Scala has none).
Details: the [docs site](https://staticle.github.io/codebro/docs/debugging/dap).

## Scripts

The full list is in `package.json`; the ones you will reach for:

```bash
npm run dev            # dev server
npm run build          # typecheck + production build
npm run test:e2e       # Playwright suite
npm run test:templates # compile every generated template natively in Docker
npm run audit          # fallow audit on changed code
npm run hooks          # install the pre-commit audit hook
```

## Testing

`npm run test:e2e` drives the app in a real browser: every wasm debug backend and language
server is exercised end to end, and the debugger dock is tested through the UI. It keeps its
browser profile in `.e2e/profile`, so fetched wasm runtimes stay cached between runs.

```bash
npm run test:e2e -- e2e/dap-wasm-go.spec.ts   # one spec
CODEBRO_E2E_PORT=5470 npm run test:e2e         # another Vite port
```

## Deployment

The production app is a static site:

```bash
npm run build
```

Serve `dist/` from any static host. The host must:

- serve `index.html` for unknown paths (SPA fallback), so deep links work;
- send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`
  (the wasm debug workers need cross-origin isolation for SharedArrayBuffer);
- serve `/wasm/` with `Access-Control-Allow-Origin: *`, and `.gz` files without
  `Content-Encoding: gzip` (the runtimes decompress those themselves);
- serve `sw.js` and `manifest.webmanifest` unhashed and revalidatable (`no-cache`):
  the service worker caches hashed bundles cache-first and navigations
  network-first, so a deploy reaches installed apps on their next navigation.

## Documentation

Full documentation lives at [staticle.github.io/codebro](https://staticle.github.io/codebro/) (Docusaurus,
source in [`docs/`](docs/)):

- [Introduction](https://staticle.github.io/codebro/docs/getting-started/introduction) - what codebro is and how it works
- [Languages](https://staticle.github.io/codebro/docs/languages) - supported languages and adding a new one
- [Problems](https://staticle.github.io/codebro/docs/problems) - problem JSON format, constraints, test cases and ingestion
- [Driver SDK](https://staticle.github.io/codebro/docs/sdk) - type schema, stdin codec, literals and templates
- [Debugging](https://staticle.github.io/codebro/docs/debugging/dap) - DAP debuggers and LSP language servers
- [Developer](https://staticle.github.io/codebro/docs/developer/architecture) - architecture and verification
- [Deployment](https://staticle.github.io/codebro/docs/deployment) - GitHub Pages, Netlify and wasm runtimes
- [Releases](https://staticle.github.io/codebro/docs/releases) - release history and how to cut one

## Layout

```
src/
  components/   UI shell (header, problem panel, code panel, test panel, debug dock)
  codemirror/   editor setup, language modes, breakpoint gutter
  data/         typed problem data compiled from problems/*.json
  engine/       fast (browser workers), dap (debugger protocol), lsp (language
                servers), driver (shared type schema, stdin codec, literals and
                templates)
  state/        zustand store
  types.ts      shared contracts
problems/       problem JSON sources, compiled into src/data/problems/
docs/           Docusaurus docs site (source for staticle.github.io/codebro)
scripts/        runtime asset fetchers, problem ingestion, git hooks
```

## Attributions

<table>
  <tr><td width="150"><img src="docs/attributions/doocs.png" alt="doocs"></td><td>Problem data: <a href="https://github.com/doocs/leetcode">doocs/leetcode</a></td></tr>
  <tr><td width="150"><img src="docs/attributions/usf.png" alt="University of San Francisco"></td><td>DSA visualisation reference: <a href="http://www.cs.usfca.edu/~galles/visualization">USF/UBC Data Structures Visualization</a> (David Galles, Yves Lucet), FreeBSD license — consulted as a reference for <a href="docs/dsa-parity.md">parity</a>; no code embedded</td></tr>
  <tr><td><img src="docs/attributions/qwen.png" alt="Qwen"></td><td>Qwen 4 35B A3B</td></tr>
  <tr><td><img src="docs/attributions/deepseek.png" alt="DeepSeek"></td><td>DeepSeek V4.1 Flash 1214</td></tr>
  <tr><td><img src="docs/attributions/subq.png" alt="SubQ"></td><td>SubQ Savant 1.4</td></tr>
  <tr><td><img src="docs/attributions/opencode.png" alt="OpenCode"></td><td><a href="https://opencode.ai">OpenCode</a></td></tr>
  <tr><td><img src="docs/attributions/claude-code.png" alt="OpenCode"></td><td>Claude Code</td></tr>
</table>

The three models were run through OpenCode and Claude Code; no Claude model was used.
