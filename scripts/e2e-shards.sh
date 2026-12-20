#!/bin/sh
# Runs the Playwright suite as two parallel groups, one guest and one Vite port
# each. Two guests fit the host's cores; more oversubscribe the emulated CPUs
# and slow every guest down. Each group keeps its own browser profile and
# output directory so the data disks and traces never collide.
#
# The groups are balanced by measured duration, not by test count: the
# language-parameterised specs are split so the slow servers (kotlin, scala,
# erlang, swift) do not all land in one group. Tests tagged `@serial` (worker
# startup budgets, the Python DAP handshake, Swift's lldb-dap) run last, alone,
# on an idle host instead of racing a second guest.
set -eu
cd "$(dirname "$0")/.."
mkdir -p .e2e

# A preview run serves one production build to both groups. The build bundles
# the harness page and skips the multi-GB public copy; the guest's assets are
# linked in instead, so building costs seconds rather than copying 6 GB.
if [ "${CODEBRO_E2E_PREVIEW:-0}" = 1 ]; then
  echo "building the preview bundle"
  # `--mode e2e-preview` keeps the kernel handle the app tests drive; the bundle
  # is still a production build, so the tests run against what ships.
  if [ -f public/vm/debian-fat.ext4 ]; then
    VITE_DISTRO_URL=/vm/debian-fat.ext4 VITE_VM_OFFLINE=1 \
      npx vite build --mode e2e-preview > .e2e/preview-build.log 2>&1
  else
    npx vite build --mode e2e-preview > .e2e/preview-build.log 2>&1
  fi
  rm -rf dist/vm dist/wasm
  ln -s ../public/vm dist/vm
  ln -s ../public/wasm dist/wasm
fi

pids=""
run_group() {
  name=$1
  port=$2
  langs=$3
  lsp=$4
  shift 4
  CODEBRO_E2E_PORT=$port \
  CODEBRO_E2E_PROFILE=".e2e/profile-$name" \
  CODEBRO_E2E_OUTPUT="test-results-$name" \
  CODEBRO_E2E_LANGS=$langs \
  CODEBRO_E2E_LSP=$lsp \
    npx playwright test "$@" --grep-invert '@serial' --workers=1 \
    > ".e2e/group-$name.log" 2>&1 &
  pids="$pids $!"
}

# Group a: the light debug languages plus the app and DAP specs.
run_group a 5200 \
  c,cpp,rust,go,python,python3,racket,javascript,typescript,php,ruby,java,elixir \
  javascript,typescript,java,elixir \
  e2e/app.spec.ts e2e/dap.spec.ts e2e/guest.spec.ts e2e/debug.spec.ts e2e/lsp.spec.ts
# Group b: the heavy JVM, Erlang and Swift servers, the Dart step test and the
# UI suites.
run_group b 5201 \
  dart,kotlin,scala,erlang,swift \
  dart,swift,kotlin,erlang \
  e2e/dart-step.spec.ts e2e/debug.spec.ts e2e/editor.spec.ts e2e/lsp.spec.ts e2e/lsp-ui.spec.ts e2e/perf.spec.ts

status=0
for pid in $pids; do
  wait "$pid" || status=1
done

# Timing-sensitive checks run after the groups, when the host is idle again.
# The tail starts from a fresh guest profile: a session that failed mid-handshake
# leaves lldb state that breaks the next Swift run.
CODEBRO_E2E_PORT=5202 \
CODEBRO_E2E_PROFILE=.e2e/profile-serial \
CODEBRO_E2E_OUTPUT=test-results-serial \
CODEBRO_E2E_FRESH=1 \
  npx playwright test e2e/dap.spec.ts e2e/debug.spec.ts e2e/lsp-ui.spec.ts \
    --grep '@serial' --workers=1 \
  > .e2e/group-serial.log 2>&1 || status=1

for name in a b serial; do
  summary=$(grep -E '^[[:space:]]+[0-9]+ (passed|failed|flaky)' ".e2e/group-$name.log" | tail -2 | tr '\n' ' ')
  echo "group $name: ${summary:-no summary, see .e2e/group-$name.log}"
done

exit "$status"
