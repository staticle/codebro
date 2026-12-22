/**
 * Installs toolchains inside the shared unkernel guest from the local apt
 * mirror.
 *
 * The guest has no internet: its apt sources point at the page's own
 * `/vm/apt` mirror, which the VM network spec routes for the guest. Debian's
 * stock sources are moved aside because every name there is routed to the same
 * mirror, and the mirror is trusted locally (it is served from our own
 * origin). In development the Vite server also hosts a Wisp proxy, but
 * installing from the mirror never needs it.
 */
import type { KernelHandle } from 'unkernel/web';
import { getGuest } from './kernel';
import { errorMessage } from './util';

const APT_HOST = 'deb.debian.org';
const SOURCE_LIST = '/etc/apt/sources.list.d/codebro.list';
const DEBIAN_SOURCES = '/etc/apt/sources.list.d/debian.sources';

async function run(vm: KernelHandle, program: string, args: string[], input?: string) {
  return vm.exec(program, args, { cwd: '/work', input });
}

/**
 * The packages the guest does not have yet. One `dpkg-query` for the whole
 * list: every exec is a round trip through the emulated guest, and an adapter
 * asking for four packages should not pay four of them.
 */
async function missing(vm: KernelHandle, packages: string[]): Promise<string[]> {
  let result;
  try {
    result = await run(vm, 'dpkg-query', ['-W', '-f=${Package}\t${Status}\n', ...packages]);
  } catch (err) {
    // A guest booted from a stale or partial image has no dpkg-query at all;
    // every later apt command would fail with the same opaque exec error.
    throw new Error(
      `The guest could not run dpkg-query (${errorMessage(err)}). ` +
        'The VM image in this browser may be stale or incomplete: clear the site data and reload.',
    );
  }
  const installed = new Set<string>();
  for (const line of result.stdout.split('\n')) {
    const [name, ...status] = line.split('\t');
    if (name && status.join('\t').includes('install ok installed')) installed.add(name);
  }
  return packages.filter((name) => !installed.has(name));
}

async function configureMirror(vm: KernelHandle): Promise<void> {
  const source = `deb [trusted=yes] http://${APT_HOST}/debian ./\n`;
  await run(vm, 'sudo', ['tee', SOURCE_LIST], source);
  await run(vm, 'sudo', ['sh', '-c', `mv -f ${DEBIAN_SOURCES} ${DEBIAN_SOURCES}.disabled 2>/dev/null || true`]);
}

/**
 * The guest whose apt sources this page session already configured and
 * refreshed. `apt-get update` costs a guest round trip and a package-index
 * parse, and the mirror does not change while a guest runs, so later installs
 * reuse it.
 */
let preparedFor: KernelHandle | null = null;

async function prepareApt(vm: KernelHandle): Promise<void> {
  if (preparedFor === vm) return;
  await configureMirror(vm);
  const update = await run(vm, 'sudo', ['apt-get', 'update']);
  if (update.exitCode !== 0) {
    throw new Error(`apt-get update failed: ${[update.stdout, update.stderr].filter(Boolean).join('\n')}`);
  }
  preparedFor = vm;
}

async function installPackages(packages: string[]): Promise<void> {
  const { vm } = await getGuest();
  const absent = await missing(vm, packages);
  if (absent.length === 0) return;
  await prepareApt(vm);
  const result = await aptInstall(vm, absent);
  if (result.exitCode === 0) {
    await cleanPackageCache(vm);
    return;
  }
  // A reload during a previous install leaves dpkg half-configured; finish it
  // and retry once instead of failing every later install in this guest.
  if (interruptedDpkg(result)) {
    await run(vm, 'sudo', ['dpkg', '--configure', '-a']);
    const retry = await aptInstall(vm, absent);
    if (retry.exitCode === 0) {
      await cleanPackageCache(vm);
      return;
    }
    throw installError(retry);
  }
  throw installError(result);
}

function aptInstall(vm: KernelHandle, packages: string[]) {
  return run(vm, 'sudo', ['apt-get', 'install', '-y', '--allow-unauthenticated', ...packages]);
}

function interruptedDpkg(result: { stdout: string; stderr: string }): boolean {
  return /dpkg was interrupted|dpkg --configure -a/.test(`${result.stdout}\n${result.stderr}`);
}

/** The downloaded .debs are ~400 MiB once every toolchain is installed. */
async function cleanPackageCache(vm: KernelHandle): Promise<void> {
  await run(vm, 'sudo', ['apt-get', 'clean']).catch(() => undefined);
}

function installError(result: { exitCode: number | null; stdout: string; stderr: string }): Error {
  const detail = [result.stdout, result.stderr].filter(Boolean).join('\n');
  if (/No space left on device/.test(detail)) {
    return new Error(
      `The guest ran out of disk space (exit ${result.exitCode}). ` +
        `Remove packages from the guest or use the fat VM image.`,
    );
  }
  return new Error(`apt-get install failed: ${detail}`);
}

/**
 * One apt operation at a time: concurrent LSP/DAP sessions (React StrictMode
 * mounts twice) share the guest, and apt takes a global lock. A later caller
 * waits for the running install and then finds its packages already present.
 */
let installQueue: Promise<void> = Promise.resolve();

/** Installs the packages the guest does not have yet; a no-op when it has them. */
export function ensurePackages(packages: string[]): Promise<void> {
  if (packages.length === 0) return Promise.resolve();
  const next = installQueue.then(() => installPackages(packages));
  installQueue = next.catch(() => undefined);
  return next;
}
