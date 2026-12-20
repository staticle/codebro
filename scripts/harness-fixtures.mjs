#!/usr/bin/env node
// Bundles the TypeScript fixture generator and runs it on Node.
//
// The generator imports the app's driver/harness modules, which use Vite-style
// extensionless imports; esbuild resolves them the same way the dev server does.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The bundle lives in the repo's cache directory so external imports
// (`typescript`) resolve from node_modules at run time.
const outfile = path.join(root, 'node_modules/.cache/codebro-harness-fixtures.mjs');
mkdirSync(path.dirname(outfile), { recursive: true });

await build({
  entryPoints: [path.join(root, 'scripts/harness-fixtures.ts')],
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
