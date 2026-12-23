# Go language server (worker)

The Go LSP runs in a Web Worker with no unkernel guest: a small Go program
using the toolchain's own front end, compiled to wasm.

- `runtime/` - the Go server (`go/parser` + `go/types`), a regular stdio LSP
  server. `stream_js.go` replaces stdio with a JS bridge in wasm; on a host the
  server reads `CODEBRO_GO_EXPORTS` for stdlib export data.
- `../go-worker.ts` - the worker: it frames the page's LSP messages into the Go
  program and forwards the server's output back through the shared
  `worker-server.ts` transport.
- `wasm.ts` - loads `wasm_exec.js`, the wasm and the export-data bundle.

Diagnostics are the implemented feature; `initialize` advertises document sync
only. Completion, hover and definition are answered with null and are not
advertised.

## Assets

`public/wasm/go-lsp/` is gitignored and built by `scripts/go-lsp-build.mjs`:

```sh
node scripts/go-lsp-build.mjs
node scripts/go-lsp-build.mjs --unpacked /tmp/go-exports   # for host runs
CODEBRO_GO_LSP_ROOTS=fmt,strings node scripts/go-lsp-build.mjs
```

- `go-lsp.wasm` - `GOOS=js GOARCH=wasm` build of `runtime/`.
- `wasm_exec.js` - from the same Go toolchain.
- `exports.bin.gz` - compiler export data for the stdlib roots in the script
  and their dependency closure, so `go/types` can import the standard library
  without a filesystem. Regenerate it with the same toolchain as the wasm:
  export data is compiler-version specific.

Run the server on a host without a browser:

```sh
node scripts/go-lsp-build.mjs --unpacked /tmp/go-exports
cd src/engine/lsp/go/runtime
CODEBRO_GO_EXPORTS=/tmp/go-exports go run .
```
