# beam-bundle

The Popcorn eval app the fast engine's elixir and erlang runners execute in the
browser. `scripts/build-beam-bundle.sh` cooks it with Popcorn's Mix toolchain
(`mix popcorn.cook`, OTP 29 via Docker) into `public/wasm/beam-otp/`, which the
workers load through `@swmansion/popcorn`.

The GenServer in `lib/codebro_beam.ex` is adapted from Popcorn's
`examples/eval-in-wasm`: it exposes `eval_elixir`, `eval_erlang` and
`eval_erlang_module` actions. The per-language harnesses
(`src/engine/fast/*-harness.ts`) generate the code those actions evaluate.

The beam LSP and DAP backends still run on the fetched AtomVM bundle
(`public/wasm/beam/runtime/`); this bundle is only for the fast engine.