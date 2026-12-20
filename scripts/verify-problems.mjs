#!/usr/bin/env node
// Bundles the TypeScript problem verifier and runs it on Node.
//
// The verifier imports the app's driver/harness modules, which use Vite-style
// extensionless imports; esbuild resolves them the same way the dev server does.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'node_modules/.cache/codebro-verify-problems.mjs');
mkdirSync(path.dirname(outfile), { recursive: true });

await build({
  entryPoints: [path.join(root, 'scripts/verify-problems.ts')],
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
