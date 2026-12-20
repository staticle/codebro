#!/usr/bin/env node
// Vendors the official Dart SDK runtime into the local apt mirror as a .deb.
//
//   npm run fetch:dart
//   npm run fetch:dart -- --force   # download and rebuild again
//
// Debian's Dart packages are not the language (its `dart` source package is
// the DART robotics library), so the guest has no Dart toolchain of its own.
// This script downloads the official linux-arm64 SDK (pinned in
// scripts/dart-sdk.json), keeps only the files the VM debugger needs (the VM,
// the kernel service and the VM service snapshots), packs them under
// /opt/dart-sdk and drops the package into public/vm/apt, which the guest
// installs from like any other package.
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { debVersion, downloadPinned, installDeb, vendorPaths } from './vendored-deb.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(resolve(root, 'scripts/dart-sdk.json'), 'utf8'));
const { cacheDir, staging, aptDir, repoDir, deb } = vendorPaths(root, {
  cache: 'codebro-dart',
  package: manifest.package,
  version: manifest.version,
  revision: manifest.revision,
});
const archive = resolve(cacheDir, 'dartsdk-linux-arm64-release.zip');
const force = process.argv.includes('--force');

/** Bytes in `path`, walking directories: lib/ is most of the installed size. */
function sizeOf(path) {
  const stat = statSync(path);
  if (!stat.isDirectory()) return stat.size;
  return readdirSync(path).reduce((total, name) => total + sizeOf(resolve(path, name)), 0);
}

/** Unpacks the selected SDK files into the package staging tree. */
function stage() {
  rmSync(staging, { recursive: true, force: true });
  const unpack = resolve(cacheDir, 'unpack');
  rmSync(unpack, { recursive: true, force: true });
  // A trailing slash selects a whole directory tree (`lib/`); unzip matches
  // `dir/*` across subdirectories, while a bare directory name matches nothing.
  const patterns = manifest.files.map((file) => `dart-sdk/${file}${file.endsWith('/') ? '*' : ''}`);
  execFileSync('unzip', ['-q', archive, ...patterns, '-d', unpack]);
  const dataDir = resolve(staging, manifest.installDir.slice(1));
  let installedSize = 0;
  for (const file of manifest.files) {
    const relative = file.replace(/\/$/, '');
    const target = resolve(dataDir, relative);
    mkdirSync(dirname(target), { recursive: true });
    renameSync(resolve(unpack, 'dart-sdk', relative), target);
    installedSize += sizeOf(target);
  }
  execFileSync('chmod', ['755', resolve(dataDir, 'bin/dartvm')]);
  rmSync(unpack, { recursive: true, force: true });

  return [
    `Package: ${manifest.package}`,
    `Version: ${debVersion(manifest)}`,
    'Architecture: arm64',
    'Maintainer: codebro <dev@codebro.local>',
    'Depends: libc6',
    'Section: devel',
    'Priority: optional',
    `Installed-Size: ${Math.ceil(installedSize / 1024)}`,
    `Description: ${manifest.description}`,
    ' The official linux-arm64 Dart SDK runtime (VM, kernel service and VM',
    ` service snapshots) installed under ${manifest.installDir}.`,
    '',
  ].join('\n');
}

await downloadPinned(manifest.url, manifest.sha256, cacheDir, force);
const control = stage();
installDeb({ staging, control, deb, repoDir, aptDir, manifest });
