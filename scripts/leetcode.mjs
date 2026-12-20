#!/usr/bin/env node
// Bundles the LeetCode ingestion pipeline and runs one stage.
//
//   node scripts/leetcode.mjs extract --repo /tmp/leetcode
//   node scripts/leetcode.mjs generate --limit 100
//   node scripts/leetcode.mjs verify --jobs 8
//   node scripts/leetcode.mjs ingest
//
// The pipeline imports the app's driver/harness modules, which use Vite-style
// extensionless imports; esbuild resolves them the same way the dev server does.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'node_modules/.cache/codebro-leetcode.mjs');
mkdirSync(path.dirname(outfile), { recursive: true });

await build({
  entryPoints: [path.join(root, 'scripts/leetcode/main.ts')],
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
