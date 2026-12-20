#!/usr/bin/env node
// Vendors an npm-based language server into the local apt mirror as a .deb.
//
//   npm run fetch:ts-lsp
//   npm run fetch:ts-lsp -- --force   # download and rebuild again
//
// Debian ships no typescript-language-server package, so the guest cannot apt
// install it. A manifest (scripts/typescript-lsp.json) pins every npm tarball
// with its URL and sha256; this script verifies the downloads, lays them out as
// a flat node_modules tree under the manifest's installDir, writes the launcher
// scripts and packs the result with the local .deb writer. The package lands in
// public/vm/apt, which the guest installs from like any other package.
//
// The script is npm-server agnostic: another server only needs its own
// manifest (package, installDir, packages, launchers) and an npm script alias.
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import {
  downloadFile,
  loadManifest,
  packDeb,
  sha256,
  writeLaunchers,
} from './vendored-deb.mjs';

const { manifest, force, cacheDir, staging, aptDir, repoDir, deb } = loadManifest(
  process.argv.slice(2),
  'codebro-npm-lsp',
);

/** Downloads every pinned tarball into the cache and verifies its checksum. */
async function download() {
  for (const pkg of manifest.packages) {
    const archive = resolve(cacheDir, basename(new URL(pkg.url).pathname));
    await downloadFile(pkg.url, archive, force);
    const actual = sha256(archive);
    if (actual !== pkg.sha256) {
      throw new Error(`Checksum mismatch for ${pkg.name}: ${actual} != ${pkg.sha256}`);
    }
  }
}

/** Unpacks each npm tarball into <installDir>/node_modules/<name>. */
function stage() {
  rmSync(staging, { recursive: true, force: true });
  const dataDir = resolve(staging, manifest.installDir.slice(1));
  const modules = resolve(dataDir, 'node_modules');
  const unpack = resolve(cacheDir, 'unpack');
  for (const pkg of manifest.packages) {
    const archive = resolve(cacheDir, basename(new URL(pkg.url).pathname));
    rmSync(unpack, { recursive: true, force: true });
    mkdirSync(unpack, { recursive: true });
    // npm tarballs always wrap their files in a single package/ directory.
    execFileSync('tar', ['-xzf', archive, '-C', unpack]);
    const target = resolve(modules, pkg.name);
    mkdirSync(dirname(target), { recursive: true });
    rmSync(target, { recursive: true, force: true });
    renameSync(resolve(unpack, 'package'), target);
  }
  rmSync(unpack, { recursive: true, force: true });

  writeLaunchers(
    dataDir,
    manifest,
    (entry) => `#!/bin/sh\nexec node "${manifest.installDir}/${entry}" "$@"\n`,
  );
  return dataDir;
}

await download();
const dataDir = stage();
packDeb({
  staging,
  dataDir,
  manifest,
  deb,
  repoDir,
  aptDir,
  detail: 'Vendored npm packages installed under',
});
