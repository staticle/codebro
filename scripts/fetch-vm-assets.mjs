#!/usr/bin/env node
// Fetches the unkernel VM assets into public/vm (gitignored).
//
//   npm run fetch:vm                      # Debian image of the installed unkernel version
//   UNKERNEL_DISTRO_NAME=alpine npm run fetch:vm
//   UNKERNEL_DISTRO_URL=https://…/custom.erofs npm run fetch:vm
//
// The kernel ships inside the `unkernel` npm package and is copied locally.
// The distro images are release assets of the matching unkernel version.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readIndex, registerAsset, registerKernel, writeIndex } from './vm-index.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'public/vm');
mkdirSync(outDir, { recursive: true });

const kernelSrc = resolve(root, 'node_modules/unkernel/dist/unkernel.wasm');
const kernelOut = resolve(outDir, 'unkernel.wasm');
if (existsSync(kernelSrc)) {
  copyFileSync(kernelSrc, kernelOut);
  console.log(`kernel  → ${kernelOut}`);
} else {
  console.warn('kernel: node_modules/unkernel/dist/unkernel.wasm not found; run npm install first');
}

const pkg = JSON.parse(readFileSync(resolve(root, 'node_modules/unkernel/package.json'), 'utf8'));
const distroName = process.env.UNKERNEL_DISTRO_NAME ?? 'debian';
const distroOut = resolve(outDir, `${distroName}.erofs`);
const distroUrl =
  process.env.UNKERNEL_DISTRO_URL ??
  `https://github.com/pithings/unkernel/releases/download/v${pkg.version}/${distroName}.erofs`;
/** An explicit distro request wins; otherwise an existing default is kept. */
const explicitDistro = Boolean(process.env.UNKERNEL_DISTRO_NAME || process.env.UNKERNEL_DISTRO_URL);

if (existsSync(distroOut)) {
  console.log(`distro  → ${distroOut} (already present)`);
} else {
  console.log(`distro  → downloading ${distroUrl}`);
  const response = await fetch(distroUrl);
  if (!response.ok) {
    throw new Error(
      `Download failed: ${response.status} ${response.statusText}. ` +
        'Set UNKERNEL_DISTRO_URL to another image URL.',
    );
  }
  writeFileSync(distroOut, Buffer.from(await response.arrayBuffer()));
  console.log(`distro  → ${distroOut}`);
}

// Keep the other images the index already knows about: `npm run build:vm`
// registers the fat image there, and refreshing the kernel must not silently
// switch the app back to the stock distro, which reinstalls every debug
// toolchain on first use.
const index = readIndex(outDir);
await registerAsset(outDir, index, distroName, `${distroName}.erofs`);
await registerKernel(outDir, index);
const previousFile = index.default ? index.files?.[index.default] : undefined;
const keepDefault =
  !explicitDistro && Boolean(previousFile) && existsSync(resolve(outDir, previousFile));
index.default = keepDefault ? index.default : distroName;

writeIndex(outDir, index);
console.log(`index   → public/vm/distros.json (default: ${index.default})`);
