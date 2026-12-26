#!/usr/bin/env bash
# Cooks the Popcorn OTP bundle (beam-bundle/) into public/wasm/beam-otp/, the
# runtime the fast engine's elixir and erlang runners load. The output is
# committed like the other public/wasm assets so a checkout runs offline.
#
# Requires Docker. The image pins Elixir 1.20 on OTP 29 to match the wasm
# runtime @swmansion/popcorn ships; Popcorn compiles the OTP applications it
# bundles against the local OTP installation, so the majors must agree.
# A named volume caches deps and build artifacts between runs.
set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
out_dir="$repo_root/public/wasm/beam-otp"
image="elixir:1.20.5-otp-29"
cache_volume="codebro-beam-bundle-cache"

rm -rf "$out_dir"
mkdir -p "$out_dir"

docker volume create "$cache_volume" >/dev/null

docker run --rm \
  -e OUT_UID="$(id -u)" -e OUT_GID="$(id -g)" \
  -v "$repo_root/beam-bundle:/src:ro" \
  -v "$cache_volume:/work" \
  -v "$out_dir:/out" \
  "$image" \
  bash -lc '
    set -euo pipefail
    cp -a /src/. /work/
    cd /work
    mix local.hex --force
    mix local.rebar --force
    mix deps.get
    # Cook inside the volume: popcorn.cook deletes its out-dir first, and a
    # bind-mounted directory cannot be removed (file busy).
    MIX_ENV=prod mix popcorn.cook --out-dir /work/out
    find /out -mindepth 1 -delete
    cp -a /work/out/. /out/
    chown -R "$OUT_UID:$OUT_GID" /out
  '

echo "Cooked the beam bundle into $out_dir"