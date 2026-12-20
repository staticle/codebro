# codebro

An in-browser coding practice IDE: a LeetCode-style problem panel, a CodeMirror 6 editor,
resizable panes, multi-language in-browser execution and VSCode-style debugging. Everything
runs in the browser - no backend, and your code never leaves the tab.

Built with Vite, React, TypeScript, MUI, CodeMirror 6 and zustand. The Linux guest behind the
VM engine, language servers and debugger is [unkernel](https://github.com/pithings/unkernel)
(Linux in WebAssembly).

**[Try it now →](https://codebro-270.netlify.app)**

## Quick start

```bash
npm install
npm run dev
```

Every screen has a shareable URL: `/problemset/` lists the problems, and
`/problems/<slug>/<tab>` opens one (for example `/problems/two-sum/description`).

Some engines need downloaded runtimes. They are large, gitignored and fetched on demand:

```bash
npm run fetch:wasm   # fast-engine runtimes -> public/wasm
npm run fetch:vm     # Linux guest for the VM engine and debugger -> public/vm
npm run fetch:apt    # Debian package mirror for the guest -> public/vm/apt
```

The app falls back to a configured CDN when the VM files are missing.

## What runs where

| Engine | Languages | Notes |
| --- | --- | --- |
| Fast (browser workers) | JavaScript, TypeScript, Python, Ruby, PHP, Dart, Swift, Scala, C, C++, Kotlin, Rust, Go, Elixir, Java, C#, Erlang | Each language runs on a WebAssembly runtime served locally from `public/wasm`. |
| VM (unkernel guest) | Racket (default), plus command templates for every other language | Boots a real Linux guest; needs `public/vm` and a JSPI-capable browser. |

Debuggers and language servers run inside the guest too - never on the host. Other languages
return an actionable error from the fast engine until the VM assets are available.

## Scripts

The full list is in `package.json`; the ones you will reach for:

```bash
npm run dev            # dev server
npm run build          # typecheck + production build
npm run test:e2e       # Playwright suite (boots one unkernel guest)
npm run test:templates # compile every generated template natively in Docker
npm run audit          # fallow audit on changed code
npm run hooks          # install the pre-commit audit hook
```

## Testing

`npm run test:e2e` drives the app in a real browser: one guest boots, every debug adapter is
exercised end to end, and the debugger dock is tested through the UI. It runs one VM at a
time and keeps its browser profile in `.e2e/profile`, so installed packages survive between
runs.

```bash
npm run test:e2e -- e2e/debug.spec.ts        # one spec
CODEBRO_E2E_LANGS=python,ruby npm run test:e2e  # subset of the language matrix
CODEBRO_E2E_FRESH=1 npm run test:e2e            # start from an empty profile
npm run test:e2e:perf                          # guest performance profile
```

## Deployment

The production app is a static site. Build the guest image once, then the static bundle:

```bash
npm run build:vm
npm run build:static
```

Serve `dist/` from any static host. The host must:

- serve `index.html` for unknown paths (SPA fallback), so deep links work;
- send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`
  (the VM needs cross-origin isolation);
- support HTTP Range requests for `/vm/*.ext4`;
- serve `/wasm/` with `Access-Control-Allow-Origin: *`, and `.gz` files without
  `Content-Encoding: gzip` (the runtimes decompress those themselves).

## Documentation

- [`docs/problems.md`](docs/problems.md) - problem JSON format, fields and ingestion
- [`docs/sdk.md`](docs/sdk.md) - driver SDK: type schema, stdin codec, literals and templates
- [`docs/debuggers.md`](docs/debuggers.md) - debugger architecture, adapters and verification
- [`docs/lsp.md`](docs/lsp.md) - language servers, registry contract and verification
- [`docs/leetcode.md`](docs/leetcode.md) - extracting and verifying the shipped problem set

## Layout

```
src/
  components/   UI shell (header, problem panel, code panel, test panel, debug dock)
  codemirror/   editor setup, language modes, breakpoint gutter
  data/         typed problem data compiled from problems/*.json
  engine/       fast (browser workers), vm (unkernel), dap (debugger protocol),
                lsp (language servers), driver (shared type schema, stdin codec,
                literals and templates)
  state/        zustand store
  types.ts      shared contracts
problems/       problem JSON sources, compiled into src/data/problems/
docs/           problem format, driver SDK, debugger, language-server and LeetCode docs
scripts/        runtime asset and Debian mirror fetchers, problem ingestion, git hooks
```

## Attributions

<table>
  <tr><td width="150"><img src="docs/attributions/doocs.png" alt="doocs"></td><td>Problem data: <a href="https://github.com/doocs/leetcode">doocs/leetcode</a></td></tr>
  <tr><td><img src="docs/attributions/unkernel.png" alt="unkernel"></td><td>Runtime: <a href="https://github.com/pithings/unkernel">unkernel</a> (MIT and GPL-2.0)</td></tr>
  <tr><td><img src="docs/attributions/qwen.png" alt="Qwen"></td><td>Qwen 4 35B A3B</td></tr>
  <tr><td><img src="docs/attributions/deepseek.png" alt="DeepSeek"></td><td>DeepSeek V4.1 Flash 1214</td></tr>
  <tr><td><img src="docs/attributions/subq.png" alt="SubQ"></td><td>SubQ Savant 1.4</td></tr>
  <tr><td><img src="docs/attributions/opencode.png" alt="OpenCode"></td><td><a href="https://opencode.ai">OpenCode</a></td></tr>
  <tr><td><img src="docs/attributions/claude-code.png" alt="OpenCode"></td><td>Claude Code</td></tr>
</table>

The three models were run through OpenCode and Claude Code; no Claude model was used.
