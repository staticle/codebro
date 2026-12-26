# Template/harness Docker shim

The browser compiles each program in a WASM runtime, which is the authoritative
check but slow to iterate on. This shim generates the same programs - the
editor's starter template plus the hidden driver for each language - and
compiles them with native toolchains in one container.

```bash
npm run test:templates                 # every language and fixture
TEMPLATE_FILTER=go,rust npm run test:templates
TEMPLATE_SLUG=node-params npm run test:templates
```

`scripts/harness-fixtures.mjs` bundles `scripts/harness-fixtures.ts`, which
writes `docker/fixtures/<language>/<problem>/` and a `manifest.json`. The image
(`docker/Dockerfile`) installs clang, g++, Go, Rust, JDK, Ruby, PHP, Erlang,
Elixir, Racket, Node, Kotlin/JS, Scala 3, Dart and .NET, and `docker/run.py`
compiles every manifest entry, printing `PASS`/`FAIL` with the compiler output.

Notes:

- The fixture set is `e2e/fixtures/all-types.json`; C skips `deep-arrays`
  because LeetCode's C convention has no representation past two dimensions.
- Kotlin compiles with the classic JS backend (`kotlinc-js` from Kotlin 1.8),
  which supports the harness's `js()`/`dynamic` usage; the K2 backend (2.x)
  crashes on `dynamic` casts.
- Erlang and Elixir compile the user's module only: their drivers are evaluated
  by the in-browser BEAM harness at run time, not compiled as part of the program.
- JavaScript and TypeScript are syntax-checked with `new Function`, the same
  entry the worker uses; TypeScript is transpiled with `transpileModule` first,
  exactly like the worker.
- The shim is a fast pre-check. Run `npm run test:e2e` for the final browser
  verification, including execution and value conversion.
