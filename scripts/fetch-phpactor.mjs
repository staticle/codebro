#!/usr/bin/env node
// Vendors the phpactor language server into the local apt mirror as a .deb.
//
//   npm run fetch:phpactor
//   npm run fetch:phpactor -- --force   # download and rebuild again
//
// Debian trixie ships no PHP language server, so the guest cannot apt install
// one. A manifest (scripts/phpactor.json) pins the upstream phar by URL and
// sha256; this script verifies the download, stages it under the manifest's
// installDir with a launcher and packs codebro-phpactor with the local .deb
// writer. The package lands in public/vm/apt, which the guest installs from
// like any other package.
import { chmodSync, copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadPinnedManifest, packDeb } from './vendored-deb.mjs';

const args = process.argv.slice(2);
const { manifest, staging, aptDir, repoDir, deb, archive } = await loadPinnedManifest(
  args.length ? args : ['scripts/phpactor.json'],
  'codebro-phpactor',
);

// Stage the phar and a PATH-friendly launcher, then pack the tree as a .deb.
rmSync(staging, { recursive: true, force: true });
const dataDir = resolve(staging, manifest.installDir.slice(1));
const binDir = resolve(dataDir, 'bin');
mkdirSync(binDir, { recursive: true });
copyFileSync(archive, resolve(dataDir, 'phpactor.phar'));
const launcher = resolve(binDir, 'phpactor');
writeFileSync(launcher, `#!/bin/sh\nexec php "${manifest.installDir}/phpactor.phar" "$@"\n`);
chmodSync(launcher, 0o755);

packDeb({
  staging,
  dataDir,
  manifest,
  deb,
  repoDir,
  aptDir,
  detail: 'Vendored phpactor phar installed under',
});
