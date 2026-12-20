#!/usr/bin/env node
// Fetches the fast engine's wasm runtimes into public/wasm (gitignored).
//
//   npm run fetch:wasm             # every runtime in scripts/wasm-assets.json
//   npm run fetch:wasm -- python   # selected runtimes only
//   npm run fetch:wasm -- --force  # re-download files that already exist
//
// Versions and the exact package/file selection are pinned in
// scripts/wasm-assets.json. Files already on disk are skipped, so re-running
// only fills gaps; the script prints the total size of each runtime directory.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = resolve(root, 'public/wasm');
const cacheDir = resolve(root, 'node_modules/.cache/codebro-wasm');
const manifest = JSON.parse(readFileSync(resolve(root, 'scripts/wasm-assets.json'), 'utf8'));

const args = process.argv.slice(2);
const force = args.includes('--force');
const requested = args.filter((arg) => !arg.startsWith('--'));
const npmBase = 'https://cdn.jsdelivr.net/npm/';

mkdirSync(outRoot, { recursive: true });
mkdirSync(cacheDir, { recursive: true });

/** Converts a simple glob (`*`, `**`, `?`) to a regular expression. */
function globToRegExp(pattern) {
  let source = '';
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern[index];
    if (char === '*' && pattern[index + 1] === '*') {
      source += '.*';
      index++;
    } else if (char === '*') {
      source += '[^/]*';
    } else if (char === '?') {
      source += '[^/]';
    } else {
      source += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(`^${source}$`);
}

/**
 * Whether a package-relative file matches one include pattern:
 * a directory prefix, an exact path, or a glob.
 */
function matchesInclude(pattern, file) {
  const normalized = pattern.replace(/^\/+/, '');
  if (normalized.endsWith('/')) return file.startsWith(normalized);
  if (normalized.includes('*') || normalized.includes('?')) {
    return globToRegExp(normalized).test(file);
  }
  return file === normalized;
}

function selectedFiles(files, include) {
  if (!include) return files;
  return files.filter((file) =>
    include.some((pattern) => matchesInclude(pattern, file.name.replace(/^\/+/, ''))),
  );
}

/** jsDelivr's flat file listing for an npm package, cached on disk. */
async function packageListing(name, version) {
  const cacheFile = resolve(cacheDir, `${name.replaceAll('/', '__')}@${version}.json`);
  if (existsSync(cacheFile)) return JSON.parse(readFileSync(cacheFile, 'utf8'));
  const url = `https://data.jsdelivr.com/v1/packages/npm/${name}@${version}?structure=flat`;
  console.log(`index   → ${url}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not list ${name}@${version}: ${response.status} ${response.statusText}`);
  }
  const listing = await response.json();
  writeFileSync(cacheFile, `${JSON.stringify(listing)}\n`);
  return listing;
}

function encodePath(path) {
  return path
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
}

async function download(url, target, expectedSize) {
  if (!force && existsSync(target)) {
    const size = statSync(target).size;
    if (expectedSize === undefined ? size > 0 : size === expectedSize) {
      return { skipped: true, size };
    }
  }
  mkdirSync(dirname(target), { recursive: true });
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed: ${url} (${response.status} ${response.statusText})`);
  const body = Buffer.from(await response.arrayBuffer());
  writeFileSync(target, body);
  return { skipped: false, size: body.length };
}

function directorySize(dir) {
  if (!existsSync(dir)) return 0;
  let total = 0;
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) total += statSync(resolve(entry.parentPath ?? entry.path, entry.name)).size;
  }
  return total;
}

function formatSize(bytes) {
  return `${(bytes / 1048576).toFixed(1)} MiB`;
}

async function fetchRuntime(name, runtime) {
  const outDir = resolve(outRoot, name);
  let downloaded = 0;
  let skipped = 0;
  const targets = [];

  for (const file of runtime.files ?? []) {
    targets.push({
      url: `${runtime.url}${encodePath(file)}`,
      target: resolve(outDir, file),
      size: undefined,
    });
  }

  for (const entry of runtime.packages ?? []) {
    const listing = await packageListing(entry.package, entry.version);
    const files = selectedFiles(listing.files, entry.include);
    if (files.length === 0) {
      throw new Error(`No files from ${entry.package}@${entry.version} matched the manifest include list`);
    }
    console.log(
      `fetch   → ${entry.package}@${entry.version} (${files.length} files, ${formatSize(
        files.reduce((total, file) => total + file.size, 0),
      )})`,
    );
    for (const file of files) {
      const path = file.name.replace(/^\/+/, '');
      targets.push({
        url: `${npmBase}${entry.package}@${entry.version}/${encodePath(path)}`,
        target: resolve(outDir, entry.target ?? '', path),
        size: file.size,
      });
    }
  }

  for (const item of targets) {
    const result = await download(item.url, item.target, item.size);
    if (result.skipped) skipped++;
    else downloaded++;
  }

  console.log(
    `${name.padEnd(8)}→ ${formatSize(directorySize(outDir))} in public/wasm/${name}` +
      ` (${downloaded} downloaded, ${skipped} cached)`,
  );
}

for (const name of requested) {
  if (!manifest.runtimes[name]) throw new Error(`Unknown runtime "${name}" in scripts/wasm-assets.json`);
}

for (const [name, runtime] of Object.entries(manifest.runtimes)) {
  if (requested.length > 0 && !requested.includes(name)) continue;
  await fetchRuntime(name, runtime);
}
