// Shared plumbing for the scripts that vendor a runtime into the local apt
// mirror as a .deb (fetch-dart-sdk.mjs, fetch-npm-lsp.mjs, fetch-gem-lsp.mjs,
// fetch-phpactor.mjs):
// the mirror layout, the download cache, the checksum helper and the common
// manifest, launcher and packaging steps.
import { createHash } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reindexAptMirror } from './apt-mirror.mjs';
import { buildDeb } from './deb-package.mjs';

/** The repository root, one directory above scripts/. */
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Debian version of a vendored package: the upstream version plus a packaging
 * revision that a manifest bumps when the staged files change without an
 * upstream release (so a reused VM image reinstalls it).
 */
export function debVersion(manifest) {
  return `${manifest.version}-${manifest.revision ?? 1}`;
}

/**
 * Resolves and creates the directories a vendor script writes to:
 * `cacheDir` holds downloads and package staging, `repoDir` is the flat apt
 * repository and `deb` is the package path for `manifest`.
 */
export function vendorPaths(root, manifest) {
  const cacheDir = resolve(root, 'node_modules/.cache', manifest.cache);
  const staging = resolve(cacheDir, 'deb');
  const aptDir = resolve(root, 'public/vm/apt');
  const repoDir = resolve(aptDir, 'debian');
  const deb = resolve(repoDir, `${manifest.package}_${debVersion(manifest)}_arm64.deb`);
  mkdirSync(cacheDir, { recursive: true });
  mkdirSync(repoDir, { recursive: true });
  return { cacheDir, staging, aptDir, repoDir, deb };
}

/**
 * Parses `<manifest.json> [--force]` from a vendor script's argv, loads the
 * manifest and resolves its output paths. `cache` names the download cache.
 */
export function loadManifest(argv, cache) {
  const force = argv.includes('--force');
  const manifestPath = argv.find((arg) => !arg.startsWith('--'));
  if (!manifestPath) throw new Error('usage: node <vendor script> <manifest.json> [--force]');
  const manifest = JSON.parse(readFileSync(resolve(repositoryRoot, manifestPath), 'utf8'));
  return { manifest, force, ...vendorPaths(repositoryRoot, { ...manifest, cache }) };
}

/** Hex sha256 of a file. */
export function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

/** Downloads `url` to `target` unless it is cached (or `force` is set). */
export async function downloadFile(url, target, force = false) {
  if (!force && existsSync(target)) return;
  console.log(`fetch   → ${url}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`);
  }
  writeFileSync(target, Buffer.from(await response.arrayBuffer()));
}

/**
 * Downloads `url` into `cacheDir` and verifies it against the manifest's
 * pinned sha256, returning the cached archive path.
 */
export async function downloadPinned(url, expected, cacheDir, force = false) {
  const archive = resolve(cacheDir, basename(new URL(url).pathname));
  await downloadFile(url, archive, force);
  const actual = sha256(archive);
  if (actual !== expected) {
    throw new Error(`Checksum mismatch for ${url}: ${actual} != ${expected}`);
  }
  return archive;
}

/**
 * The preamble every single-archive vendor script shares: load the manifest
 * from argv, then download and verify the archive it pins.
 */
export async function loadPinnedManifest(argv, cache) {
  const loaded = loadManifest(argv, cache);
  const archive = await downloadPinned(
    loaded.manifest.url,
    loaded.manifest.sha256,
    loaded.cacheDir,
    loaded.force,
  );
  return { ...loaded, archive };
}

/** Writes one launcher per manifest entry into `<dataDir>/bin`. */
export function writeLaunchers(dataDir, manifest, scriptFor) {
  const binDir = resolve(dataDir, 'bin');
  mkdirSync(binDir, { recursive: true });
  for (const [name, entry] of Object.entries(manifest.launchers)) {
    const launcher = resolve(binDir, name);
    writeFileSync(launcher, scriptFor(entry));
    chmodSync(launcher, 0o755);
  }
}

/** Total installed size in KiB for the control file. */
function installedSize(dir) {
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name);
    const stat = statSync(full);
    bytes += stat.isDirectory() ? installedSize(full) * 1024 : stat.size;
  }
  return Math.ceil(bytes / 1024);
}

/**
 * Packs the staged file tree into the apt mirror as a .deb and reindexes the
 * mirror. `detail` is the control description line naming what was vendored,
 * e.g. "Vendored npm packages installed under".
 */
export function packDeb({ staging, dataDir, manifest, deb, repoDir, aptDir, detail }) {
  const control = [
    `Package: ${manifest.package}`,
    `Version: ${debVersion(manifest)}`,
    'Architecture: arm64',
    'Maintainer: codebro <dev@codebro.local>',
    `Depends: ${manifest.depends}`,
    'Section: devel',
    'Priority: optional',
    `Installed-Size: ${installedSize(dataDir)}`,
    `Description: ${manifest.description}`,
    ` ${detail}`,
    ` ${manifest.installDir} for the in-VM language server.`,
    '',
  ].join('\n');
  installDeb({ staging, control, deb, repoDir, aptDir, manifest });
}

/** Writes a prepared package into the mirror and reindexes it. */
export function installDeb({ staging, control, deb, repoDir, aptDir, manifest }) {
  buildDeb({ root: staging, control, out: deb });
  console.log(`package → ${deb}`);

  reindexAptMirror({ repoDir, aptDir });
  console.log(`mirror  → ${manifest.package} ${debVersion(manifest)} indexed in ${repoDir}`);
}
