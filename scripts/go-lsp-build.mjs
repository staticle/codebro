#!/usr/bin/env node
// Builds the Go language server wasm and its stdlib export-data bundle into
// public/wasm/go-lsp (gitignored), the assets src/engine/lsp/go/wasm.ts loads.
//
//   node scripts/go-lsp-build.mjs
//   node scripts/go-lsp-build.mjs --unpacked /tmp/go-exports
//   CODEBRO_GO_LSP_ROOTS=fmt,strings node scripts/go-lsp-build.mjs
//
// The wasm and the export data must come from the same Go toolchain: export
// data is compiler-version specific. The roots below are the stdlib packages
// the importer can resolve; go list -deps adds their whole closure.
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const runtimeDir = resolve(root, 'src/engine/lsp/go/runtime');
const targetDir = resolve(root, 'public/wasm/go-lsp');

/** Stdlib roots the Go importer can resolve. Extend with CODEBRO_GO_LSP_ROOTS. */
const DEFAULT_ROOTS = [
  'fmt',
  'strings',
  'strconv',
  'sort',
  'math',
  'errors',
  'unicode',
  'unicode/utf8',
  'bytes',
  'slices',
  'maps',
  'container/heap',
];

const MAGIC = Buffer.from('CGLSPEXP', 'ascii');
const VERSION = 1;

const args = process.argv.slice(2);
const unpackedIndex = args.indexOf('--unpacked');
if (unpackedIndex >= 0 && !args[unpackedIndex + 1]) {
  throw new Error('--unpacked needs an output directory');
}
const unpackedDir = unpackedIndex >= 0 ? resolve(args[unpackedIndex + 1]) : null;

function goBinary() {
  const candidates = [process.env.GO, 'go', '/usr/local/go/bin/go'].filter(Boolean);
  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ['version'], { stdio: 'ignore' });
      return candidate;
    } catch {
      // Try the next candidate.
    }
  }
  throw new Error('go is required to build the Go language server');
}

function formatSize(bytes) {
  return `${(bytes / 1048576).toFixed(1)} MiB`;
}

const go = goBinary();
const goroot = execFileSync(go, ['env', 'GOROOT'], { encoding: 'utf8' }).trim();
const goVersion = execFileSync(go, ['version'], { encoding: 'utf8' }).trim();
const roots = (process.env.CODEBRO_GO_LSP_ROOTS ?? DEFAULT_ROOTS.join(','))
  .split(',')
  .map((name) => name.trim())
  .filter(Boolean);

mkdirSync(targetDir, { recursive: true });

/* ------------------------------------ wasm ----------------------------------- */

const wasmTarget = join(targetDir, 'go-lsp.wasm');
console.log(`build  → ${goVersion} (js/wasm)`);
execFileSync(
  go,
  ['build', '-trimpath', '-ldflags=-s -w', '-o', wasmTarget, '.'],
  { cwd: runtimeDir, env: { ...process.env, GOOS: 'js', GOARCH: 'wasm' }, stdio: 'inherit' },
);

// wasm_exec.js is a matched pair with the Go toolchain that built the wasm.
const wasmExec = join(goroot, 'lib/wasm/wasm_exec.js');
if (!existsSync(wasmExec)) throw new Error(`wasm_exec.js not found under ${goroot}/lib/wasm`);
writeFileSync(join(targetDir, 'wasm_exec.js'), readFileSync(wasmExec));

/* -------------------------------- export data -------------------------------- */

const listing = execFileSync(
  go,
  ['list', '-deps', '-export', '-f', '{{if .Export}}{{.ImportPath}}|{{.Export}}{{end}}', ...roots],
  { cwd: runtimeDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
);
const exportFiles = new Map();
for (const line of listing.split('\n')) {
  if (!line) continue;
  const separator = line.indexOf('|');
  if (separator < 0) continue;
  exportFiles.set(line.slice(0, separator), line.slice(separator + 1));
}
const packages = [...exportFiles.keys()].sort();
if (packages.length === 0) throw new Error('go list returned no export data');

const entries = packages.map((name) => ({
  name,
  data: readFileSync(exportFiles.get(name)),
}));
const headerLength = MAGIC.length + 4 + 4;
const bodyLength = entries.reduce(
  (total, entry) => total + 2 + Buffer.byteLength(entry.name) + 4 + entry.data.length,
  0,
);
const archive = Buffer.alloc(headerLength + bodyLength);
MAGIC.copy(archive, 0);
let offset = MAGIC.length;
archive.writeUInt32LE(VERSION, offset);
offset += 4;
archive.writeUInt32LE(entries.length, offset);
offset += 4;
for (const entry of entries) {
  archive.writeUInt16LE(Buffer.byteLength(entry.name), offset);
  offset += 2;
  offset += archive.write(entry.name, offset);
  archive.writeUInt32LE(entry.data.length, offset);
  offset += 4;
  entry.data.copy(archive, offset);
  offset += entry.data.length;
}
const compressed = gzipSync(archive, { level: 9 });
writeFileSync(join(targetDir, 'exports.bin.gz'), compressed);

if (unpackedDir) {
  for (const entry of entries) {
    const file = join(unpackedDir, `${entry.name}.a`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, entry.data);
  }
  console.log(`unpack → ${entries.length} packages in ${unpackedDir}`);
}

const wasmSize = readFileSync(wasmTarget).length;
console.log(
  `done   → ${formatSize(wasmSize)} wasm, ${formatSize(archive.length)} export data ` +
    `(${formatSize(compressed.length)} gzip, ${entries.length} packages) in public/wasm/go-lsp`,
);
