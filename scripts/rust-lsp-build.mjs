#!/usr/bin/env node
// Builds the worker-hosted Rust language server's analyzer wasm.
//
//   node scripts/rust-lsp-build.mjs            # release build into public/wasm
//   node scripts/rust-lsp-build.mjs --check    # verify the artifact exists
//
// The server is a rust-analyzer subset built from the published ra_ap_*
// crates (pinned in src/engine/lsp/rust/server/Cargo.toml) for wasm32-wasip1.
// `--cfg no_salsa_async_drops` is mandatory: without it ra_ap_syntax's
// ParseNodeDropper spawns a thread on drop, and wasm32-wasip1 has no threads
// (the wasm would build but trap at runtime on the first parse).
//
// The artifact is gitignored (public/wasm) and built locally; there is no
// published package to fetch. The cargo target directory defaults outside the
// repository (a RA build is several GB); RUST_LSP_TARGET_DIR overrides it.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const crate = join(root, 'src/engine/lsp/rust/server');
const artifact = join(root, 'public/wasm/rust-lsp/rust-lsp.wasm');

if (process.argv.includes('--check')) {
  if (!existsSync(artifact)) {
    console.error(`missing ${artifact}; run node scripts/rust-lsp-build.mjs`);
    process.exit(1);
  }
  const bytes = readFileSync(artifact);
  console.log(`${artifact}: ${bytes.length} bytes sha256=${sha256(bytes)}`);
  process.exit(0);
}

const targetDir =
  process.env.RUST_LSP_TARGET_DIR ?? join(homedir(), '.cache/codebro-rust-lsp-target');

console.log(`crate     ${crate}`);
console.log(`target    wasm32-wasip1 (release)`);
console.log(`target dir ${targetDir}`);

execFileSync(
  'cargo',
  ['build', '--release', '--target', 'wasm32-wasip1', '--manifest-path', join(crate, 'Cargo.toml')],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      CARGO_TARGET_DIR: targetDir,
      RUSTFLAGS: [process.env.RUSTFLAGS, '--cfg no_salsa_async_drops']
        .filter(Boolean)
        .join(' '),
    },
  },
);

const built = join(targetDir, 'wasm32-wasip1/release/codebro_rust_lsp.wasm');
const bytes = readFileSync(built);
mkdirSync(dirname(artifact), { recursive: true });
writeFileSync(artifact, bytes);
const hash = sha256(bytes);
writeFileSync(
  join(dirname(artifact), 'build.json'),
  `${JSON.stringify({ target: 'wasm32-wasip1', bytes: bytes.length, sha256: hash }, null, 2)}\n`,
);
console.log(`wrote ${artifact} (${bytes.length} bytes, sha256 ${hash})`);

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}
