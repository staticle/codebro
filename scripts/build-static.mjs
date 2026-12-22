#!/usr/bin/env node
// Builds the static standalone app: the normal production build, pruned to the
// VM assets the fat image needs.
//
//   npm run build:vm       # once: public/vm/debian-fat.ext4 from the apt mirror
//   npm run build:static   # this script: vite build, prune, verify
//
// `dist/` is then a self-contained static site: no backend, no Wisp proxy, and
// no apt mirror. The guest boots the fat image read-only and never installs
// anything. The host must send COOP/COEP headers and support Range requests for
// /vm/*.ext4; see the "Static deployment" section in README.md.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vmDir = resolve(root, 'public/vm');
const distDir = resolve(root, 'dist');
const distVm = resolve(distDir, 'vm');

function fail(message) {
  console.error(`[static] ${message}`);
  process.exit(1);
}

function readIndex() {
  const path = resolve(vmDir, 'distros.json');
  if (!existsSync(path)) fail('public/vm/distros.json is missing. Run `npm run fetch:vm` first.');
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fail('public/vm/distros.json is not valid JSON.');
  }
}

const index = readIndex();
const name = index.default;
const file = name ? index.files?.[name] : undefined;
if (!file || !file.endsWith('.ext4')) {
  fail(
    'the default distro is not a fat ext4 image. Run `npm run build:vm` ' +
      '(after `npm run fetch:vm` and `npm run fetch:apt -- …`).',
  );
}
const image = resolve(vmDir, file);
if (!existsSync(image)) fail(`public/vm/${file} is missing. Run \`npm run build:vm\` first.`);
if (!existsSync(resolve(vmDir, 'unkernel.wasm'))) {
  fail('public/vm/unkernel.wasm is missing. Run `npm run fetch:vm` first.');
}

console.log(`[static] fat image: public/vm/${file} (${(statSync(image).size / 2 ** 30).toFixed(2)} GiB)`);
execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });

if (!existsSync(distVm)) fail('the build produced no dist/vm directory.');
// The apt mirror and the stock image are only needed for on-demand installs in
// development; the fat image already contains every package.
rmSync(resolve(distVm, 'apt'), { recursive: true, force: true });
for (const entry of readdirSync(distVm)) {
  if (entry.endsWith('.erofs')) rmSync(resolve(distVm, entry), { force: true });
}
// Keep the index honest: it must not name images this directory does not ship,
// and it keeps only the versions of the assets that remain.
const versions = Object.fromEntries(
  Object.entries(index.versions ?? {}).filter(([key]) => key === name || key === 'unkernel'),
);
const distroIndex = { default: name, files: { [name]: file } };
if (Object.keys(versions).length) distroIndex.versions = versions;
writeFileSync(resolve(distVm, 'distros.json'), `${JSON.stringify(distroIndex, null, 2)}\n`);

for (const required of ['unkernel.wasm', file, 'distros.json']) {
  if (!existsSync(resolve(distVm, required))) fail(`dist/vm/${required} is missing.`);
}

console.log('[static] dist/ is ready to serve as a static site.');
console.log('[static] Required: COOP/COEP headers, Range requests for /vm/*.ext4,');
console.log('[static] and the /wasm/ CORS rules documented in README.md.');
