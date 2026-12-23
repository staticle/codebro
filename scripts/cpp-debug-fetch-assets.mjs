#!/usr/bin/env node
// Fetches the wasm-idle LLDB + WAMR wasm debug runtime into
// public/wasm/clang/debug-cpp (gitignored), for the C++ wasm debug backend.
//
//   node scripts/cpp-debug-fetch-assets.mjs           # download what is missing
//   node scripts/cpp-debug-fetch-assets.mjs --force   # re-download and re-verify all
//
// Provenance: https://seorii.page/wasm-idle/wasm-debug/runtime-manifest.v2.json
// (wasm-idle 1.8.0 deployment, llvmorg-22.1.8). The manifest is pinned by its
// own SHA-256 below and every asset is checked against the manifest's receipt;
// a mismatch is fatal, never a silent fallback. The deployment serves the two
// wasm files as `.wasm.gz`, so they are inflated before hashing and writing.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const MANIFEST_URL = 'https://seorii.page/wasm-idle/wasm-debug/runtime-manifest.v2.json';
const MANIFEST_SHA256 = '78e65afcf84ed709c6d166f4ef55bf34e5e3b10c61155a3484547cb8b27bd3a1';
const BASE_URL = new URL('./', MANIFEST_URL);

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'public/wasm/clang/debug-cpp');
const force = process.argv.includes('--force');

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed: ${url} (${response.status} ${response.statusText})`);
  }
  return Buffer.from(await response.arrayBuffer());
}

/** Downloads one manifest entry and verifies it against its receipt. */
async function fetchVerified(entry, field, target, { gzip = false } = {}) {
  const expected = entry[`${field}Sha256`];
  if (typeof expected !== 'string') {
    throw new Error(`The manifest has no ${field}Sha256 receipt for ${target}`);
  }
  if (!force && existsSync(target)) {
    const existing = readFileSync(target);
    if (sha256(existing) === expected) {
      console.log(`cached  ${target.slice(root.length + 1)} (${existing.length} bytes)`);
      return;
    }
    console.log(`stale   ${target.slice(root.length + 1)}; downloading again`);
  }
  const url = new URL(entry[field] + (gzip ? '.gz' : ''), BASE_URL);
  const body = gzip ? gunzipSync(await download(url)) : await download(url);
  const actual = sha256(body);
  if (actual !== expected) {
    throw new Error(
      `SHA-256 mismatch for ${url}:\n  manifest: ${expected}\n  received: ${actual}`,
    );
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, body);
  console.log(`fetched ${target.slice(root.length + 1)} (${body.length} bytes, sha256 ${actual.slice(0, 16)}…)`);
}

mkdirSync(outDir, { recursive: true });

const manifestBytes = await download(MANIFEST_URL);
const manifestSha = sha256(manifestBytes);
if (manifestSha !== MANIFEST_SHA256) {
  throw new Error(
    `Runtime manifest changed:\n  pinned:   ${MANIFEST_SHA256}\n  received: ${manifestSha}`,
  );
}
writeFileSync(resolve(outDir, 'runtime-manifest.v2.json'), manifestBytes);
console.log(`manifest runtime-manifest.v2.json (${manifestBytes.length} bytes, sha256 ${manifestSha.slice(0, 16)}…)`);

const manifest = JSON.parse(manifestBytes.toString('utf8'));
const debuggerSection = manifest.debugger;
if (!debuggerSection || debuggerSection.transport !== 'shared-ring-v1') {
  throw new Error('The runtime manifest has no shared-ring-v1 debugger section');
}

for (const [name, entry] of [
  ['lldb', debuggerSection.lldb],
  ['targetRuntime', debuggerSection.targetRuntime],
]) {
  const label = name === 'lldb' ? 'lldb' : 'wamr';
  await fetchVerified(entry, 'js', resolve(outDir, entry.js));
  await fetchVerified(entry, 'worker', resolve(outDir, entry.worker));
  await fetchVerified(entry, 'wasm', resolve(outDir, entry.wasm), { gzip: true });
  console.log(`${label.padEnd(6)}→ ${entry.js}, ${entry.worker}, ${entry.wasm}`);
}

console.log(`\nC++ debug runtime is in public/wasm/clang/debug-cpp/ (${debuggerSection.lldb.llvmVersion}).`);
