#!/usr/bin/env node
// Builds the local apt mirror the VM guest installs from (public/vm/apt, gitignored).
//
//   npm run fetch:apt -- python3 python3-debugpy
//   npm run fetch:apt -- gdb lldb ruby php-cli php-xdebug
//
// Each requested package and its Depends/Pre-Depends closure is downloaded from
// the pinned Debian trixie arm64 mirror, a flat Packages index is regenerated
// with dpkg-scanpackages and Release/InRelease/Release.gpg are (re)written and
// signed with a repo-local key, whose public half lands next to the mirror.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reindexAptMirror } from './apt-mirror.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const aptDir = resolve(root, 'public/vm/apt');
const repoDir = resolve(aptDir, 'debian');
const cacheDir = resolve(root, 'node_modules/.cache/codebro-apt');
const packagesFile = resolve(cacheDir, 'Packages');
const distroPath = resolve(cacheDir, 'Packages.xz');
mkdirSync(repoDir, { recursive: true });
mkdirSync(cacheDir, { recursive: true });

const mirror = process.env.DEBIAN_MIRROR ?? 'http://deb.debian.org/debian';
const suite = process.env.DEBIAN_SUITE ?? 'trixie';
const arch = process.env.DEBIAN_ARCH ?? 'arm64';

// The trixie main index is one big text file; cache the decompressed copy.
if (!existsSync(packagesFile)) {
  const url = `${mirror}/dists/${suite}/main/binary-${arch}/Packages.xz`;
  console.log(`index   → downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Index download failed: ${response.status} ${response.statusText}`);
  writeFileSync(distroPath, Buffer.from(await response.arrayBuffer()));
  execFileSync('xz', ['-dkf', distroPath], { stdio: 'inherit' });
}

const index = readFileSync(packagesFile, 'utf8');
const stanzas = index.split('\n\n');
const byName = new Map();
for (const stanza of stanzas) {
  const name = /^Package: (.+)$/m.exec(stanza)?.[1];
  if (name && !byName.has(name)) byName.set(name, stanza);
}

// Virtual packages (libre2-11-absl20240722, ...) are satisfied through
// another package's Provides field, which apt resolves but a name lookup
// does not; index the providers so the closure can pick one.
const providers = new Map();
for (const [name, stanza] of byName) {
  const provides = /^Provides: (.+)$/m.exec(stanza)?.[1] ?? '';
  for (const part of provides.split(',')) {
    const virtual = part.trim().split(/[ (:=<\[]/)[0];
    if (!virtual) continue;
    const list = providers.get(virtual) ?? [];
    list.push(name);
    providers.set(virtual, list);
  }
}

/** The package apt would pick for a dependency name: real first, then a provider. */
function packageFor(name) {
  if (byName.has(name)) return name;
  return providers.get(name)?.[0] ?? name;
}

const requested = process.argv.slice(2);
if (requested.length === 0) {
  console.error('usage: npm run fetch:apt -- <package> [package...]');
  process.exit(1);
}

const closure = new Map();
const queue = [...requested];
while (queue.length > 0) {
  const name = queue.shift();
  if (closure.has(name)) continue;
  const stanza = byName.get(name);
  if (!stanza) {
    console.warn(`missing → ${name} is not in ${suite} main ${arch}; skipping`);
    continue;
  }
  closure.set(name, stanza);
  for (const field of ['Pre-Depends', 'Depends']) {
    const value = new RegExp(`^${field}: (.+)$`, 'm').exec(stanza)?.[1] ?? '';
    for (const group of value.split(',')) {
      const alternatives = group
        .split('|')
        .map((part) => part.trim().split(/[ (:\[]/)[0])
        .filter(Boolean);
      const pick = packageFor(alternatives.find((candidate) => byName.has(candidate)) ?? alternatives[0]);
      if (pick) queue.push(pick);
    }
  }
}

for (const [name, stanza] of closure) {
  const filename = /^Filename: (.+)$/m.exec(stanza)?.[1];
  const target = resolve(repoDir, filename.split('/').pop());
  if (existsSync(target)) continue;
  const url = `${mirror}/${filename}`;
  console.log(`fetch   → ${name} (${url})`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed for ${name}: ${response.status}`);
  writeFileSync(target, Buffer.from(await response.arrayBuffer()));
}

reindexAptMirror({ repoDir, aptDir, arch });

const total = [...closure.keys()].length;
console.log(`mirror  → ${total} packages indexed in ${repoDir}`);
