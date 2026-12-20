#!/usr/bin/env node
// Builds the fat VM image: a Debian guest image with every package of the
// local apt mirror (public/vm/apt) preinstalled, so the app never installs
// anything on first run.
//
//   npm run fetch:vm                     # kernel + stock distro
//   npm run fetch:apt -- <package...>     # the apt mirror (branches add to it)
//   npm run build:vm                     # this script
//
// It boots the guest in Node (unkernel/node) with the stock distro and a
// scratch data disk, installs the whole mirror closure, and has the guest
// itself pack the merged root file system into one ext4 distro image under
// public/vm. `distros.json` is updated so the app boots the fat image by
// default.
//
// Everything runs in the guest and is offline once the assets above are
// present: the apt mirror is served to the guest from this process over the
// VM's loopback gateway, and mke2fs comes from the mirror (e2fsprogs).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  closeSync,
  copyFileSync,
  createReadStream,
  existsSync,
  ftruncateSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  truncateSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  bundledBoot,
  createImageFromKwsparse,
  createKernel,
  loadKernelModule,
  nodeFs,
} from 'unkernel/node';
import { LSP_SERVERS } from '../src/engine/vm/lsp.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const APT_HOST = '10.0.2.2';
const BLOCK_SIZE = 4096;
/** Slack over the exported tree for ext4 metadata and directories. */
const IMAGE_SLACK = 1.25;
const IMAGE_MIN_SLACK = 128 * 1024 * 1024;
const INSTALL_TIMEOUT_MS = 60 * 60 * 1000;
const TOOLS = [
  'bash', 'cc', 'gcc', 'g++', 'gdb', 'make',
  'python3', 'debugpy', 'node', 'npm', 'tsc',
  'go', 'dlv', 'socat',
  'javac', 'java', 'javap',
  'php', 'ruby', 'gem',
  'racket', 'rustc',
  'tar', 'gzip', 'xz', 'mke2fs', 'e2fsck',
];

const options = parseOptions(process.argv.slice(2));
const paths = {
  kernel: resolve(root, 'public/vm/unkernel.wasm'),
  stock: resolve(root, 'public/vm/debian.erofs'),
  apt: resolve(root, 'public/vm/apt'),
  out: resolve(root, options.out),
  build: resolve(root, options.buildDir),
};

function parseOptions(argv) {
  const parsed = {
    name: process.env.CODEBRO_VM_IMAGE_NAME ?? 'debian-fat',
    out: 'public/vm',
    buildDir: 'node_modules/.cache/codebro-vm-image',
    memoryMiB: Number(process.env.CODEBRO_VM_MEMORY_MIB ?? 2048),
    diskGiB: Number(process.env.CODEBRO_VM_DISK_GIB ?? 32),
    keep: false,
    reuse: false,
    extraPackages: [],
  };
  const withValue = new Set(['--name', '--out', '--build-dir', '--memory', '--disk-gib', '--packages']);
  const apply = {
    '--keep': () => { parsed.keep = true; },
    '--reuse': () => { parsed.reuse = true; },
    '--name': (value) => { parsed.name = value; },
    '--out': (value) => { parsed.out = value; },
    '--build-dir': (value) => { parsed.buildDir = value; },
    '--memory': (value) => { parsed.memoryMiB = Number(value); },
    '--disk-gib': (value) => { parsed.diskGiB = Number(value); },
    '--packages': (value) => parsed.extraPackages.push(...value.split(/\s+/).filter(Boolean)),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const handler = apply[argv[i]];
    if (!handler) throw new Error(`unknown option: ${argv[i]}`);
    handler(withValue.has(argv[i]) ? argv[++i] : undefined);
  }
  return parsed;
}

function log(message) {
  console.log(`[vm-image] ${message}`);
}

/** One entry per language-server command; entries sharing a spec collapse. */
function lspServers() {
  const byCommand = new Map();
  for (const spec of Object.values(LSP_SERVERS)) {
    if (!spec) continue;
    const entry = byCommand.get(spec.command) ?? {
      command: spec.command,
      packages: new Set(),
      assets: new Set(),
    };
    for (const name of spec.packages) entry.packages.add(name);
    for (const path of spec.assets ?? []) entry.assets.add(path);
    byCommand.set(spec.command, entry);
  }
  return [...byCommand.values()].map(({ command, packages, assets }) => ({
    command,
    packages: [...packages],
    assets: [...assets],
  }));
}

/** Every LSP package must be in the mirror, or the image would lack a server. */
function requireLspPackages(apt, servers) {
  const packages = [...new Set(servers.flatMap((server) => server.packages))];
  const missing = packages.filter((name) => !apt.byName.has(name));
  if (missing.length === 0) return;
  throw new Error(
    `the apt mirror is missing language-server packages: ${missing.join(' ')}. ` +
      `Run \`npm run fetch:apt -- ${missing.join(' ')}\` and retry.`,
  );
}

/**
 * The installed image must actually expose each registered server command and
 * the files the spec says it loads. A stale vendored package can still ship the
 * command while its data tree (a snapshot, an SDK) is missing.
 */
async function verifyLspServers(vm, servers) {
  const missing = [];
  for (const server of servers) {
    const targets = [
      { path: server.command, check: `command -v ${JSON.stringify(server.command)}` },
      ...server.assets.map((path) => ({ path, check: `test -e ${JSON.stringify(path)}` })),
    ];
    for (const target of targets) {
      const result = await rootExec(vm, target.check);
      if (result.exitCode !== 0) missing.push(target.path);
    }
  }
  if (missing.length > 0) {
    throw new Error(`the image is missing language-server files: ${missing.join(' ')}`);
  }
}

function requireFile(path, hint) {
  if (!existsSync(path)) throw new Error(`${path} is missing. ${hint}`);
  return path;
}

function sha256File(path) {
  return execFileSync('sha256sum', [path], { encoding: 'utf8' }).split(' ')[0];
}

/* ------------------------------- apt index -------------------------------- */

/** The mirror's Packages index as package stanzas plus reverse dependencies. */
function loadAptIndex(packagesFile) {
  const index = readFileSync(packagesFile, 'utf8');
  const byName = new Map();
  for (const stanza of index.split('\n\n')) {
    const name = /^Package: (.+)$/m.exec(stanza)?.[1];
    if (name && !byName.has(name)) byName.set(name, stanza);
  }
  if (byName.size === 0) throw new Error(`${packagesFile} lists no packages.`);
  const rdeps = new Map();
  for (const [name, stanza] of byName) {
    for (const dep of directDependencies(stanza)) {
      if (!byName.has(dep)) continue;
      if (!rdeps.has(dep)) rdeps.set(dep, new Set());
      rdeps.get(dep).add(name);
    }
  }
  return { byName, rdeps };
}

function directDependencies(stanza) {
  const deps = [];
  for (const field of ['Pre-Depends', 'Depends']) {
    const value = new RegExp(`^${field}: (.+)$`, 'm').exec(stanza)?.[1] ?? '';
    for (const group of value.split(',')) {
      for (const alternative of group.split('|')) {
        const name = alternative.trim().split(/[ (:\[]/)[0];
        if (name) deps.push(name);
      }
    }
  }
  return deps;
}

/** `start` and every package that depends on it, directly or not. */
function reverseClosure(rdeps, start) {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    for (const dependent of rdeps.get(queue.shift()) ?? []) {
      if (seen.has(dependent)) continue;
      seen.add(dependent);
      queue.push(dependent);
    }
  }
  return seen;
}

/* ------------------------------ apt server -------------------------------- */

/** The local mirror over HTTP, the way the app serves it from /vm/apt. */
async function startAptServer(aptDir) {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const file = resolve(aptDir, `.${decodeURIComponent(url.pathname)}`);
    if (!file.startsWith(aptDir) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, {
      'content-length': statSync(file).size,
      'content-type': 'application/octet-stream',
    });
    createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { server, port: server.address().port };
}

/* --------------------------------- guest ---------------------------------- */

function rootExec(vm, command, extra = {}) {
  return vm.exec('sh', ['-c', command], {
    cwd: '/work',
    user: 'root',
    maxBuffer: 128 * 1024 * 1024,
    ...extra,
  });
}

async function bootGuest(kernelModule, dataDiskPath, workDir, memoryMiB) {
  const started = Date.now();
  const vm = await createKernel({
    kernel: kernelModule,
    distro: paths.stock,
    mounts: { '/work': nodeFs(workDir) },
    disks: [{ kind: 'file', path: dataDiskPath }],
    net: { kind: 'net', backend: { kind: 'direct' }, hostLoopback: true },
    memoryMiB,
    log: (message) => log(`kernel: ${message}`),
  });
  log(`guest booted in ${Date.now() - started} ms`);
  return vm;
}

/** A data disk big enough for the install plus a full copy of the root. */
async function prepareDataDisk(kernelModule, dataDiskPath) {
  if (!existsSync(dataDiskPath) || !options.reuse) {
    rmSync(dataDiskPath, { force: true });
    const template = bundledBoot(kernelModule).datadisk;
    if (!template) throw new Error('the kernel carries no data disk template');
    const made = await createImageFromKwsparse(dataDiskPath, template);
    log(`data disk: ${made.size} bytes, ${made.blocks} blocks`);
  } else {
    log(`reusing ${dataDiskPath}`);
  }
  const wanted = options.diskGiB * 1024 ** 3;
  if (statSync(dataDiskPath).size < wanted) {
    const fd = openSync(dataDiskPath, 'r+');
    ftruncateSync(fd, wanted);
    closeSync(fd);
  }
}

async function configureMirror(vm, port) {
  const source = `deb [trusted=yes] http://${APT_HOST}:${port}/debian ./\n`;
  const script = [
    `printf '%s' '${source}' > /etc/apt/sources.list.d/codebro.list`,
    'mv -f /etc/apt/sources.list.d/debian.sources /etc/apt/sources.list.d/debian.sources.disabled 2>/dev/null || true',
    "printf '#!/bin/sh\\nexit 101\\n' > /usr/sbin/policy-rc.d && chmod +x /usr/sbin/policy-rc.d",
    'apt-get update -o Acquire::Retries=3 -qq',
  ].join('\n');
  const result = await rootExec(vm, script);
  if (result.exitCode !== 0) {
    throw new Error(`apt-get update failed:\n${result.stdout}\n${result.stderr}`);
  }
}

/** Installs every mirror package, dropping what the partial mirror cannot satisfy. */
async function installMirror(vm, apt, requested) {
  const { rdeps } = apt;
  let wanted = [...requested];
  const skipped = [];
  for (;;) {
    log(`installing ${wanted.length} packages (${skipped.length} skipped so far)`);
    const result = await rootExec(vm, aptInstallCommand(wanted), {
      signal: AbortSignal.timeout(INSTALL_TIMEOUT_MS),
    });
    if (result.exitCode === 0) {
      writeFileSync(resolve(paths.build, 'skipped.json'), `${JSON.stringify([...new Set(skipped)], null, 2)}\n`);
      return { skipped };
    }
    const broken = unmetDependencies(`${result.stdout}\n${result.stderr}`);
    const drop = broken
      .flatMap((name) => [...reverseClosure(rdeps, name)])
      .filter((name) => wanted.includes(name));
    if (drop.length === 0) {
      throw new Error(
        `apt-get install failed and no package could be dropped:\n${tail(`${result.stdout}\n${result.stderr}`)}`,
      );
    }
    skipped.push(...drop);
    wanted = wanted.filter((name) => !drop.includes(name));
    log(`dropped (mirror cannot satisfy their dependencies): ${drop.join(' ')}`);
  }
}

function aptInstallCommand(packages) {
  return [
    'DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends',
    '--allow-unauthenticated -o Dpkg::Options::=--force-confnew',
    packages.join(' '),
  ].join(' ');
}

function unmetDependencies(output) {
  const names = new Set();
  const pattern = /^\s+(\S+) : .*(?:Depends|Pre-Depends): .*(?:not installable|not going to be installed)/gm;
  for (const match of output.matchAll(pattern)) names.add(match[1].replace(/:arm64$/, ''));
  // A protected init package (systemd-sysv, pulled in by dbus-user-session)
  // has no candidate in a guest that boots kw-init. apt names it directly, so
  // drop its reverse closure like any other unsatisfiable dependency.
  const unavailable =
    /^Package '?([^'\s]+)'? is not available, but is referred to by another package/gm;
  for (const match of output.matchAll(unavailable)) names.add(match[1]);
  const noCandidate = /^E: Package '([^']+)' has no installation candidate/gm;
  for (const match of output.matchAll(noCandidate)) names.add(match[1]);
  return [...names];
}

function tail(text, lines = 60) {
  return text.trimEnd().split('\n').slice(-lines).join('\n');
}

/** Every package the guest's dpkg database knows, with its installed version. */
async function installedPackages(vm) {
  const result = await rootExec(vm, "dpkg-query -W -f='${Package}\\t${Version}\\n'");
  if (result.exitCode !== 0) throw new Error(`dpkg-query failed: ${tail(result.stderr, 10)}`);
  return new Map(
    result.stdout
      .split('\n')
      .map((line) => line.split('\t'))
      .filter(([name]) => Boolean(name))
      .map(([name, version]) => [name.trim(), (version ?? '').trim()]),
  );
}

/** The Version field of a Packages stanza. */
function stanzaVersion(stanza) {
  return /^Version: (.+)$/m.exec(stanza ?? '')?.[1].trim();
}

async function cleanGuest(vm) {
  const script = [
    'apt-get clean',
    'rm -rf /var/lib/apt/lists/* /var/cache/apt/archives/*.deb',
    'rm -f /etc/apt/sources.list.d/codebro.list /usr/sbin/policy-rc.d',
    'mv -f /etc/apt/sources.list.d/debian.sources.disabled /etc/apt/sources.list.d/debian.sources 2>/dev/null || true',
    'rm -rf /root/.cache /root/.npm /tmp/* /var/log/apt/* /var/log/dpkg.log',
    'rm -f /var/lib/dpkg/status-old',
    'rm -rf /data/staging /data/root.tar',
    // Docs and translations are the largest part of the image no adapter,
    // language server or toolchain reads at run time. Racket keeps its
    // collections, but not its documentation.
    'rm -rf /usr/share/doc/* /usr/share/man/* /usr/share/info/*',
    'rm -rf /usr/share/gtk-doc/* /usr/share/help/* /usr/share/locale/*',
    'rm -rf /usr/share/racket/doc*',
    // Tells the e2e suite (and anyone in the guest) that this root already has
    // every mirror package, so no apt install is expected at run time.
    `printf '%s\\n' '${options.name}' > /etc/codebro-fat-image`,
  ].join('\n');
  const result = await rootExec(vm, script);
  if (result.exitCode !== 0) log(`cleanup warnings: ${tail(result.stderr, 10)}`);
}

/**
 * Toolchain parts no adapter, language server or debug session uses. They are
 * removed from the packed root but stay installed in the package database,
 * which is what the app's provisioning check reads.
 */
const PRUNE_PATHS = [
  // The Swift language server keeps sourcekitd and its host plugins, so only
  // the clangd the Swift toolchain bundles is dropped: C/C++ use the system
  // clangd and sourcekit-lsp brings its own parser.
  '/usr/libexec/swift/bin/clangd',
  // SwiftPM, the doc compiler and LLVM profiling tools: the Swift adapter
  // compiles one file with `swiftc -g -Onone` and debugs it with lldb-dap.
  '/usr/libexec/swift/bin/swift-package',
  '/usr/libexec/swift/bin/swift-build-tool',
  '/usr/libexec/swift/bin/swift-build-sdk-interfaces',
  '/usr/libexec/swift/bin/swift-format',
  '/usr/libexec/swift/bin/swift-api-checker.py',
  '/usr/libexec/swift/bin/swift-api-digester',
  '/usr/libexec/swift/bin/swift-plugin-server',
  '/usr/libexec/swift/bin/repl_swift',
  '/usr/libexec/swift/bin/docc',
  '/usr/libexec/swift/bin/llvm-ar',
  '/usr/libexec/swift/bin/llvm-cov',
  '/usr/libexec/swift/bin/llvm-profdata',
  // The driver never passes -use-ld=lld; clang links with the system GNU ld.
  '/usr/libexec/swift/bin/lld',
  '/usr/libexec/swift/bin/ld.lld',
  '/usr/libexec/swift/bin/ld64.lld',
  '/usr/bin/swift-build',
  '/usr/bin/swift-run',
  '/usr/bin/swift-package',
  // Static Swift stdlib and the LTO plugin: `swiftc` links dynamically and
  // never enables LTO here.
  '/usr/libexec/swift/lib/swift_static',
  '/usr/libexec/swift/lib/libLTO.so.17',
  // kotlinc uses /usr/share/kotlin/kotlinc/lib/kotlin-compiler.jar; the
  // embeddable jar only exists for Maven builds.
  '/usr/share/java/kotlin-compiler-embeddable*',
  '/usr/share/maven-repo/org/jetbrains/kotlin/kotlin-compiler-embeddable',
  // The guest is headless: Racket's GUI launcher and the wxWidgets/WebKit
  // stack that Erlang's graphical observer pulls in are never opened. The
  // Erlang adapter drives `int:auto_attach` from erlang-debugger, which needs
  // neither wx nor its web view.
  '/usr/lib/aarch64-linux-gnu/racket/gracket',
  '/usr/bin/gracket',
  '/usr/lib/erlang/lib/wx-*',
  '/usr/lib/aarch64-linux-gnu/libwx_*',
  '/usr/lib/aarch64-linux-gnu/libwebkit2gtk-4.1.so*',
  '/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1',
  '/usr/lib/aarch64-linux-gnu/libjavascriptcoregtk-4.1.so*',
  '/usr/lib/aarch64-linux-gnu/libflite*',
  '/usr/lib/aarch64-linux-gnu/libgallium*',
  '/usr/lib/aarch64-linux-gnu/libjxl*',
  '/usr/lib/aarch64-linux-gnu/gstreamer-1.0',
];

async function pruneGuest(vm) {
  // Globs stay unquoted so the guest shell expands them; everything else is
  // quoted so a path with spaces or brackets stays one argument.
  const commands = PRUNE_PATHS.map((path) => (path.includes('*') ? `rm -rf ${path}` : `rm -rf '${path}'`));
  const result = await rootExec(vm, commands.join('\n'));
  if (result.exitCode !== 0) log(`prune warnings: ${tail(result.stderr, 10)}`);
}

async function toolReport(vm) {
  const script = TOOLS.map(
    (tool) => `printf '%s %s\\n' '${tool}' "$(command -v ${tool} || echo MISSING)"`,
  ).join('\n');
  const result = await rootExec(vm, script);
  return Object.fromEntries(
    result.stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => [line.split(' ')[0], line.slice(line.indexOf(' ') + 1)]),
  );
}

async function packageReport(vm) {
  const result = await rootExec(vm, "dpkg-query -W -f='${Package} ${Version}\\n' 2>/dev/null");
  return result.stdout
    .trim()
    .split('\n')
    .filter(Boolean)
    .sort();
}

/* ------------------------------ image packing ----------------------------- */

/**
 * Stage the merged root on the guest's data disk and let the guest's own
 * mke2fs write the ext4 image to /work. Staging on ext4 keeps the original
 * owners; a host-side packer would lose them (no root on the host).
 */
async function packImage(vm, name) {
  const image = `/work/${name}.ext4`;
  log('staging the merged root file system');
  let started = Date.now();
  const staged = await rootExec(
    vm,
    [
      'set -e',
      'rm -rf /data/staging /data/root.tar',
      'mkdir /data/staging',
      'tar -C / --one-file-system --warning=no-file-changed --sort=name -cpf /data/root.tar .',
      'tar -C /data/staging -xpf /data/root.tar',
      'rm -f /data/root.tar',
    ].join('\n'),
    { signal: AbortSignal.timeout(30 * 60 * 1000) },
  );
  if (staged.exitCode !== 0) throw new Error(`staging failed:\n${tail(staged.stderr)}`);
  log(`staged in ${Math.round((Date.now() - started) / 1000)}s`);

  const du = await rootExec(vm, 'du -sb /data/staging | cut -f1');
  const bytes = Number(du.stdout.trim());
  if (!Number.isFinite(bytes) || bytes <= 0) throw new Error(`could not size the staged root: ${du.stdout}`);
  const blocks = Math.ceil((bytes * IMAGE_SLACK + IMAGE_MIN_SLACK) / BLOCK_SIZE) + 16384;

  log(`packing ${bytes} bytes of root into ${blocks} blocks`);
  started = Date.now();
  const epoch = Number(process.env.SOURCE_DATE_EPOCH ?? 0);
  const pack = await rootExec(
    vm,
    [
      'set -e',
      `find /data/staging -depth -exec touch -h -d @${epoch} {} + || true`,
      `rm -f '${image}'`,
      `SOURCE_DATE_EPOCH=${epoch} mke2fs -q -t ext4 -b ${BLOCK_SIZE} -L kwroot -U ${imageUuid(name)} ` +
        `-E root_owner=0:0,lazy_itable_init=0,lazy_journal_init=0,hash_seed=${imageUuid(name)} ` +
        `-d /data/staging '${image}' ${blocks}`,
      `fs=0; e2fsck -fy '${image}' || fs=$?; [ "$fs" -le 2 ]`,
      'rm -rf /data/staging',
    ].join('\n'),
    { signal: AbortSignal.timeout(30 * 60 * 1000) },
  );
  if (pack.exitCode !== 0) throw new Error(`packing failed:\n${tail(`${pack.stdout}\n${pack.stderr}`)}`);
  log(`packed in ${Math.round((Date.now() - started) / 1000)}s`);
  return image;
}

/** rename(), or a copy when the build directory is on another file system. */
function moveFile(from, to) {
  try {
    renameSync(from, to);
  } catch (error) {
    if (error?.code !== 'EXDEV') throw error;
    copyFileSync(from, to);
    rmSync(from, { force: true });
  }
}

/**
 * Shrinks the packed ext4 image to the minimum the file system needs. The
 * build's slack is for mke2fs's metadata, not for shipping: `resize2fs -M`
 * returns the unused blocks and the file is truncated to the new size. A host
 * without a compatible resize2fs keeps the unsplit image instead of failing.
 */
function shrinkImage(path) {
  const info = () => execFileSync('dumpe2fs', ['-h', path], { encoding: 'utf8' });
  const blocks = (text) => Number(/^Block count:\s+(\d+)/m.exec(text)?.[1]);
  const blockSize = (text) => Number(/^Block size:\s+(\d+)/m.exec(text)?.[1]);
  try {
    const before = blocks(info());
    execFileSync('resize2fs', ['-M', path], { stdio: 'inherit' });
    const after = info();
    const count = blocks(after);
    const size = blockSize(after);
    if (!Number.isFinite(count) || !Number.isFinite(size)) return;
    truncateSync(path, count * size);
    log(`shrunk ${path}: ${before} -> ${count} blocks (${statSync(path).size} bytes)`);
  } catch (error) {
    log(`could not shrink ${path}: ${error instanceof Error ? error.message : error}`);
  }
}

function imageUuid(name) {
  const hex = createHash('sha256').update(`codebro-vm-image:${name}`).digest('hex');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-');
}

/* -------------------------------- metadata -------------------------------- */

function writeMetadata({ name, imagePath, packages, skipped, tools, aptIndex }) {
  const metadata = {
    name,
    file: `${name}.ext4`,
    format: 'ext4',
    label: 'kwroot',
    bytes: statSync(imagePath).size,
    sha256: sha256File(imagePath),
    uuid: imageUuid(name),
    base: 'debian.erofs',
    kernel: 'unkernel.wasm',
    aptIndexSha256: aptIndex,
    packageCount: packages.length,
    packages,
    skipped,
    tools,
  };
  writeFileSync(resolve(paths.out, `${name}.json`), `${JSON.stringify(metadata, null, 2)}\n`);
  writeDistroIndex(name);
  return metadata;
}

function writeDistroIndex(name) {
  const indexPath = resolve(paths.out, 'distros.json');
  const current = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, 'utf8')) : {};
  const files = { ...(current.files ?? {}), [name]: `${name}.ext4` };
  if (!files.debian && existsSync(paths.stock)) files.debian = 'debian.erofs';
  writeFileSync(indexPath, `${JSON.stringify({ default: name, files }, null, 2)}\n`);
  log(`distro index: ${indexPath} (default ${name})`);
}

/* ---------------------------------- main ---------------------------------- */

async function main() {
  const started = Date.now();
  requireFile(paths.kernel, 'Run `npm run fetch:vm` first.');
  requireFile(paths.stock, 'Run `npm run fetch:vm` first.');
  const packagesFile = requireFile(
    resolve(paths.apt, 'debian/Packages'),
    'Run `npm run fetch:apt -- <package...>` first.',
  );
  mkdirSync(paths.build, { recursive: true });
  mkdirSync(paths.out, { recursive: true });
  const workDir = resolve(paths.build, 'work');
  mkdirSync(workDir, { recursive: true });

  const apt = loadAptIndex(packagesFile);
  const aptIndex = sha256File(packagesFile);
  const requested = [...apt.byName.keys(), ...options.extraPackages];
  const lsp = lspServers();
  requireLspPackages(apt, lsp);
  log(`apt mirror: ${apt.byName.size} packages, ${lsp.length} language servers`);

  const { server, port } = await startAptServer(paths.apt);
  const kernelModule = await loadKernelModule(paths.kernel);
  const dataDiskPath = resolve(paths.build, 'data.img');
  try {
    await prepareDataDisk(kernelModule, dataDiskPath);
    const vm = await bootGuest(kernelModule, dataDiskPath, workDir, options.memoryMiB);
    let skipped = [];
    let tools = {};
    let packages = [];
    try {
      if (options.reuse) {
        log('--reuse: keeping the packages already in the data disk');
        const saved = resolve(paths.build, 'skipped.json');
        if (existsSync(saved)) skipped = JSON.parse(readFileSync(saved, 'utf8'));
        // The mirror grows between builds (vendored language servers, new
        // tools); install what this disk does not have yet - or has at an
        // older version, which is how a vendored package revision reaches a
        // reused image - instead of forcing a from-scratch build.
        const installed = await installedPackages(vm);
        const missing = requested.filter((name) => {
          if (skipped.includes(name)) return false;
          const version = installed.get(name);
          if (version === undefined) return true;
          const mirror = stanzaVersion(apt.byName.get(name));
          return mirror !== undefined && mirror !== version;
        });
        if (missing.length > 0) {
          log(`--reuse: installing ${missing.length} packages the mirror gained`);
          await configureMirror(vm, port);
          const added = await installMirror(vm, apt, missing);
          skipped = [...new Set([...skipped, ...added.skipped])];
          writeFileSync(saved, `${JSON.stringify(skipped, null, 2)}\n`);
        }
      } else {
        await configureMirror(vm, port);
        ({ skipped } = await installMirror(vm, apt, requested));
      }
      const mke2fs = await rootExec(vm, 'command -v mke2fs');
      if (mke2fs.exitCode !== 0) {
        throw new Error(
          'The apt mirror has no mke2fs (e2fsprogs). Run `npm run fetch:apt -- e2fsprogs` once and retry.',
        );
      }
      tools = await toolReport(vm);
      packages = await packageReport(vm);
      await verifyLspServers(vm, lsp);
      await cleanGuest(vm);
      await pruneGuest(vm);
      const guestImage = await packImage(vm, options.name);
      const imagePath = resolve(paths.out, `${options.name}.ext4`);
      moveFile(resolve(workDir, guestImage.slice('/work/'.length)), imagePath);
      shrinkImage(imagePath);
      const metadata = writeMetadata({
        name: options.name,
        imagePath,
        packages,
        skipped,
        tools,
        aptIndex,
      });
      log(`done in ${Math.round((Date.now() - started) / 1000)}s: ${imagePath} (${metadata.bytes} bytes)`);
    } finally {
      await vm.sync({ timeout: 60_000 }).catch(() => false);
      await vm.stop().catch(() => undefined);
    }
    if (!options.keep) {
      rmSync(dataDiskPath, { force: true });
      rmSync(resolve(paths.build, 'skipped.json'), { force: true });
    }
  } finally {
    server.close();
  }
}

main().catch((error) => {
  console.error(`[vm-image] ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});
