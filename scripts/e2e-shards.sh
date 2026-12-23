#!/bin/sh
# Runs the Playwright suite as two parallel groups, one Vite port each. Each
# group keeps its own browser profile and output directory so traces never
# collide.
#
# The groups are balanced by measured duration, not by test count. Tests tagged
# `@serial` (worker startup budgets) run last, alone, on an idle host.
set -eu
cd "$(dirname "$0")/.."
mkdir -p .e2e

# A preview run serves one production build to both groups. The build bundles
# the harness page and skips the public copy; the wasm assets are linked in
# instead, so building costs seconds rather than copying 600 MB.
if [ "${CODEBRO_E2E_PREVIEW:-0}" = 1 ]; then
  echo "building the preview bundle"
  npx vite build --mode e2e-preview > .e2e/preview-build.log 2>&1
  rm -rf dist/wasm
  ln -s ../public/wasm dist/wasm
fi

pids=""
run_group() {
  name=$1
  port=$2
  lsp=$3
  shift 3
  CODEBRO_E2E_PORT=$port \
  CODEBRO_E2E_PROFILE=".e2e/profile-$name" \
  CODEBRO_E2E_OUTPUT="test-results-$name" \
  CODEBRO_E2E_LSP=$lsp \
    npx playwright test "$@" --grep-invert '@serial' --workers=1 \
    > ".e2e/group-$name.log" 2>&1 &
  pids="$pids $!"
}

# Group a: the app and the generic language-server matrix.
run_group a 5200 \
  javascript,typescript,dart,racket \
  e2e/app.spec.ts e2e/lsp.spec.ts
# Group b: the editor and language-server UI suites.
run_group b 5201 \
  '' \
  e2e/editor.spec.ts e2e/lsp-ui.spec.ts

status=0
for pid in $pids; do
  wait "$pid" || status=1
done

# Timing-sensitive checks run after the groups, when the host is idle again.
CODEBRO_E2E_PORT=5202 \
CODEBRO_E2E_PROFILE=.e2e/profile-serial \
CODEBRO_E2E_OUTPUT=test-results-serial \
  npx playwright test e2e/lsp-ui.spec.ts \
    --grep '@serial' --workers=1 \
  > .e2e/group-serial.log 2>&1 || status=1

for name in a b serial; do
  summary=$(grep -E '^[[:space:]]+[0-9]+ (passed|failed|flaky)' ".e2e/group-$name.log" | tail -2 | tr '\n' ' ')
  echo "group $name: ${summary:-no summary, see .e2e/group-$name.log}"
done

exit "$status"
