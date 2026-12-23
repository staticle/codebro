#!/usr/bin/env bash
# Builds the debug-hook-capable Java compiler into public/wasm/java/debug
# (the Wasm-GC compiler the Java wasm DAP backend compiles user code with).
#
# The compiler is the teavm-javac fork (TeaVM's Wasm-GC backend plus OpenJDK's
# javac) patched by scripts/patches/teavm-javac-debug-hooks.patch:
#
#   - statement-boundary `teavmDebug.hit_<n>(id, locals...)` hooks for the
#     user's source files, described by a `teavm_hook` custom section,
#   - the `teavm.debugString` export that renders a Java object for the
#     debugger,
#   - javac local variable tables so hooks can name Java locals.
#
# Requirements: JDK 25 (JAVA_HOME or PATH), node/npm, wasm-opt (PATH or
# WASM_OPT), git and network access for Gradle/npm dependencies. The build
# takes several minutes; the artifacts are gitignored.
set -eu
cd "$(dirname "$0")/.."

root=$(pwd)
target="$root/public/wasm/java/debug"
patch="$root/scripts/patches/teavm-javac-debug-hooks.patch"
work="${JAVA_DAP_BUILD_DIR:-/tmp/opencode/java-dap-build}"
fork_url=https://github.com/Vsprocessing/teavm-javac
fork_revision=3503e025bc688a5f116ffbf3059976fba7cfe7c9

java_bin=${JAVA_HOME:+$JAVA_HOME/bin/java}
if [ -z "$java_bin" ]; then
  java_bin=$(command -v java || true)
fi
if [ -z "$java_bin" ]; then
  echo "java is required (JDK 25) to build the Java debug compiler" >&2
  exit 1
fi
java_version=$("$java_bin" -version 2>&1 | sed -n 's/.*version "\([0-9]*\).*/\1/p')
if [ "$java_version" != "25" ]; then
  echo "JDK 25 is required to build the Java debug compiler (found $java_version); set JAVA_HOME" >&2
  exit 1
fi
wasm_opt="${WASM_OPT:-wasm-opt}"
if ! command -v "$wasm_opt" >/dev/null 2>&1; then
  echo "wasm-opt (binaryen) is required to build the Java debug compiler; put it on PATH or set WASM_OPT" >&2
  exit 1
fi

rm -rf "$work"
mkdir -p "$work"
git init -q "$work/teavm-javac"
git -C "$work/teavm-javac" remote add origin "$fork_url"
git -C "$work/teavm-javac" fetch -q --depth 1 origin "$fork_revision"
git -C "$work/teavm-javac" checkout -q FETCH_HEAD
git -C "$work/teavm-javac" apply "$patch"

(cd "$work/teavm-javac" && ./gradlew :compiler:createDist --console=plain)

mkdir -p "$work/backup"
if [ -d "$target" ]; then
  cp -a "$target/." "$work/backup/"
fi
rm -rf "$target"
mkdir -p "$target"
unzip -o -q "$work/teavm-javac/compiler/build/distributions/dist.zip" -d "$target"
echo "built $target with the teavm-javac fork at $fork_revision"
