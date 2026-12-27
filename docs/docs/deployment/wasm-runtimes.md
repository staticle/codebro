---
title: wasm runtimes
sidebar_position: 40
---

# wasm runtimes

`public/wasm` is the only source of runtimes. They are committed to the
repository so a checkout runs offline, and the app never references a runtime
from a CDN.

## Fetching

```bash
npm run fetch:wasm        # the wasm runtimes -> public/wasm
npm run fetch:cpp-debug   # C/C++ debug runtime assets
```

`fetch:wasm` downloads the runtimes the fast engine and the debug backends
need. Committed runtimes mean CI and deployments never depend on an external
host at build time.

## Building locally

Some assets are built rather than fetched:

```bash
npm run build:beam        # Popcorn OTP bundle (Elixir/Erlang) -> public/wasm/beam-otp
npm run build:rust-lsp    # Rust language server wasm
npm run build:go-lsp      # Go language server wasm
```

`build:beam` cooks the Mix eval app in `beam-bundle/` with
`scripts/build-beam-bundle.sh`; the result is booted by
`src/engine/fast/beam-runtime.ts`.

## Adding a runtime

1. Produce the asset into `public/wasm/` (fetch or build script).
2. Reference it from the worker that needs it — same-origin path only.
3. Commit it. The repository is the distribution channel.

## Serving notes

On hosts that cannot set cross-origin isolation headers (GitHub Pages), the
debug workers' `SharedArrayBuffer` mailboxes are unavailable; Netlify's
`netlify.toml` sets the required COOP/COEP pair. Runtimes themselves work
anywhere they are served same-origin with the `/wasm/*` CORS headers.