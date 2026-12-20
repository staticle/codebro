#!/usr/bin/env node
// Vendors an archive-distributed language server into the local apt mirror as
// a .deb.
//
//   node scripts/fetch-archive-lsp.mjs scripts/tsgo.json
//   node scripts/fetch-archive-lsp.mjs scripts/tsgo.json --force
//
// Debian packages none of these servers, so the guest cannot apt install them.
// A manifest pins the upstream archive by URL and sha256; this script verifies
// the download, unpacks it under the manifest's installDir, writes the launcher
// scripts and packs a codebro-* package with the local .deb writer. The package
// lands in public/vm/apt, which the guest installs from like any other package.
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { loadPinnedManifest, packDeb } from './vendored-deb.mjs';

const { manifest, staging, aptDir, repoDir, deb, archive, cacheDir } = await loadPinnedManifest(
  process.argv.slice(2),
  'codebro-archive-lsp',
);

rmSync(staging, { recursive: true, force: true });
const dataDir = resolve(staging, manifest.installDir.slice(1));
mkdirSync(dataDir, { recursive: true });

/** Unpacks the archive and copies its root, minus `strip` path components. */
function unpack() {
  if (manifest.archive === 'binary') {
    const target = resolve(dataDir, basename(manifest.url));
    copyFileSync(archive, target);
    chmodSync(target, 0o755);
    return;
  }
  const unpacked = resolve(cacheDir, 'unpack');
  rmSync(unpacked, { recursive: true, force: true });
  mkdirSync(unpacked, { recursive: true });
  if (manifest.archive === 'zip') {
    execFileSync('unzip', ['-q', archive, '-d', unpacked]);
  } else {
    execFileSync('tar', ['-xzf', archive, '-C', unpacked]);
  }
  // Archives normally wrap everything in one top-level directory (server/,
  // erlang_ls-1.1.0/); `strip` says how many components to drop.
  let root = unpacked;
  for (let depth = 0; depth < (manifest.strip ?? 0); depth += 1) {
    const entries = readdirSync(root).filter((name) => name !== '__MACOSX');
    if (entries.length !== 1) {
      throw new Error(`${manifest.package}: cannot strip ${manifest.strip} levels from ${entries.join(' ')}`);
    }
    root = join(root, entries[0]);
  }
  cpSync(root, dataDir, { recursive: true });
  rmSync(unpacked, { recursive: true, force: true });
}

unpack();

// Launchers live in <installDir>/bin and are the command the LSP registry
// starts; `depends` supplies their interpreter (python3, java, escript).
const binDir = resolve(dataDir, 'bin');
for (const [name, body] of Object.entries(manifest.launchers ?? {})) {
  mkdirSync(binDir, { recursive: true });
  const launcher = resolve(binDir, name);
  writeFileSync(launcher, `#!/bin/sh\n${body}\n`);
  chmodSync(launcher, 0o755);
}

packDeb({
  staging,
  dataDir,
  manifest,
  deb,
  repoDir,
  aptDir,
  detail: `Vendored ${manifest.description} installed under`,
});
