#!/usr/bin/env bash
# Builds the debugger-capable Yaegi WebAssembly runtime into
# public/wasm/go/src (the file the Go fast runner and the Go DAP backend load).
#
# The runtime is the yaegi-wasm entry point plus the debugger bridge in
# src/engine/dap/backends/go/runtime, linked against Yaegi v0.16.3 with
# scripts/patches/yaegi-setexec.patch (setExec panics on CFG nodes that have no
# generator when a breakpoint walk reaches them).
#
# The wasm and wasm_exec.js are a matched pair: wasm_exec.js comes from the Go
# toolchain that built the wasm. Re-run this script after changing the bridge.
set -eu
cd "$(dirname "$0")/.."

root=$(pwd)
runtime="$root/src/engine/dap/backends/go/runtime"
target="$root/public/wasm/go/src"
work="${GO_DAP_BUILD_DIR:-/tmp/opencode/go-dap-build}"
yaegi_version=v0.16.3

go_bin=$(command -v go || true)
if [ -z "$go_bin" ] && [ -x /usr/local/go/bin/go ]; then
  go_bin=/usr/local/go/bin/go
fi
if [ -z "$go_bin" ]; then
  echo "go is required to build the Yaegi runtime" >&2
  exit 1
fi
goroot=$("$go_bin" env GOROOT)

rm -rf "$work"
mkdir -p "$work/build"
git clone --depth 1 --branch "$yaegi_version" https://github.com/traefik/yaegi "$work/yaegi"
git -C "$work/yaegi" apply "$root/scripts/patches/yaegi-setexec.patch"

cp "$runtime/go.mod" "$runtime/main.go" "$runtime/debug.go" "$work/build/"
cd "$work/build"
"$go_bin" mod edit -replace "github.com/traefik/yaegi=$work/yaegi"

mkdir -p "$target" "$work/backup"
for asset in yaegi-browser.wasm wasm_exec.js; do
  if [ -f "$target/$asset" ]; then
    cp -p "$target/$asset" "$work/backup/$asset"
  fi
done

GOOS=js GOARCH=wasm "$go_bin" build -trimpath -ldflags="-s -w" \
  -o "$target/yaegi-browser.wasm" .
chmod 644 "$target/yaegi-browser.wasm"
cp "$goroot/lib/wasm/wasm_exec.js" "$target/wasm_exec.js"
echo "built $target/yaegi-browser.wasm with $("$go_bin" version)"
