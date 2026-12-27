#!/usr/bin/env node
// Bundles the static solution validator and runs it on Node.
//
// The validator imports the driver's `entryName`, which uses Vite-style
// extensionless imports; esbuild resolves them the same way the dev server does.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'node_modules/.cache/codebro-validate-solutions.mjs');
mkdirSync(path.dirname(outfile), { recursive: true });

await build({
  entryPoints: [path.join(root, 'scripts/validate-solutions.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  outfile,
  logLevel: 'error',
});

process.env.CODEBRO_ROOT = root;
await import(pathToFileURL(outfile).href);