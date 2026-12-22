/**
 * The shared unkernel guest.
 *
 * One kernel serves every run in a page session. It boots lazily on first use
 * with a MemoryFs mounted at /work and a persistent data disk, so toolchains
 * installed in the guest survive reloads. Nothing here runs at module load:
 * the support check, the asset fetches and the boot all happen on demand.
 */
import { MemoryFs } from 'unkernel';
import {
  BootError,
  bundledBoot,
  checkSupport,
  createKernel,
  autoMemoryMiB,
  loadKernelModule,
  openDataDisk,
  webCpuBlocker,
} from 'unkernel/web';
import type {
  BootProgress,
  CowDisk,
  DataDiskSpec,
  KernelHandle,
  NetSpec,
  ProfileOptions,
  SupportReport,
} from 'unkernel/web';
import { resolveVmAssets, VmAssetError } from './assets';
import { VmSupportError } from './errors';
import { errorMessage, sleep } from './util';

export { VmSupportError } from './errors';

/** The guest, its host-side /work file system and how it was booted. */
export interface VmGuest {
  readonly vm: KernelHandle;
  readonly work: MemoryFs;
  readonly worker: boolean;
  /** Set when the guest has exited; getGuest() boots a new one after that. */
  dead: boolean;
}

export class VmBootError extends Error {
  readonly hint: string;

  constructor(message: string, hint: string) {
    super(message);
    this.name = 'VmBootError';
    this.hint = hint;
  }
}

/** One boot-progress event, timestamped on the page's clock. */
export interface BootStageEvent {
  stage: string;
  at: number;
  detail?: string;
}

const WORK_DIR = '/work';
const DATA_DISK_NAME = 'codebro';
/**
 * The persistent data disk's size. The bundled template is 4 GiB, which the
 * full toolchain set outgrows (the Swift toolchain alone unpacks to ~2 GiB);
 * the disk is copy-on-write, so the extra capacity costs nothing until used.
 */
const DATA_DISK_SIZE = 8 * 1024 * 1024 * 1024;
/** The guest mounts host file systems with cache=readahead,metatimeout=1000. */
const MOUNT_CACHE_MS = 1_100;
/** apt in the guest talks to this host over plain HTTP; the page serves it from /vm/apt. */
const APT_HOST = 'deb.debian.org';
const APT_ORIGIN = '/vm/apt';

/**
 * Seeds the persistent data disk and refreshes a toolchain report into /work.
 * Deliberately boring: it only creates marker files and never installs anything
 * (installs need a network and can take minutes; the user does those once and
 * they persist on the data disk).
 */
const PROVISION_SCRIPT = [
  'set -u',
  'mkdir -p "$HOME/.codebro" /work/.codebro',
  'if [ ! -f "$HOME/.codebro/seed" ]; then',
  '  printf \'codebro vm data disk seeded\\n\' > "$HOME/.codebro/seed"',
  'fi',
  ': > /work/.codebro/toolchains.txt',
  'for t in racket python3 node ruby php gcc g++ go rustc javac java kotlinc dotnet elixir erl swift dart scalac scala mono mcs; do',
  '  if command -v "$t" >/dev/null 2>&1; then printf \'%s\\n\' "$t" >> /work/.codebro/toolchains.txt; fi',
  'done',
  'if [ -f /usr/lib/kw-distro ]; then printf \'distro=%s\\n\' "$(cat /usr/lib/kw-distro)" >> /work/.codebro/toolchains.txt; fi',
  'exit 0',
].join('\n');

let pending: Promise<VmGuest> | null = null;
let current: VmGuest | null = null;
let bootAbort: AbortController | null = null;
let provisioned = false;
let lastGuestRead = 0;
let supportCheck: Promise<SupportReport> | null = null;
const bootTimeline: BootStageEvent[] = [];

/** Boot progress of the current guest, timestamped for diagnostics and tests. */
export function getBootTimeline(): BootStageEvent[] {
  return bootTimeline.map((entry) => ({ ...entry }));
}

function log(message: string): void {
  if (import.meta.env.DEV) console.debug(`[vm] ${message}`);
}

/** JSPI/WebAssembly support, checked at most once per page. */
export function checkVmSupport(): Promise<SupportReport> {
  if (!supportCheck) {
    supportCheck = (async (): Promise<SupportReport> => {
      if (typeof WebAssembly === 'undefined') {
        return {
          ok: false,
          wasm: false,
          bigint: false,
          jspi: false,
          memory64: false,
          problems: ['WebAssembly is not available in this environment.'],
        };
      }
      try {
        return await checkSupport();
      } catch (err) {
        return {
          ok: false,
          wasm: true,
          bigint: true,
          jspi: false,
          memory64: false,
          problems: [`The JSPI support check failed: ${errorMessage(err)}`],
        };
      }
    })();
  }
  return supportCheck;
}

/** The shared guest, booting it on first use. */
export async function getGuest(): Promise<VmGuest> {
  if (current && !current.dead) return current;
  if (!pending) {
    pending = bootGuest()
      .then((guest) => {
        current = guest;
        return guest;
      })
      .catch((err: unknown) => {
        pending = null;
        current = null;
        throw err;
      });
  }
  const guest = await pending;
  if (guest.dead) {
    pending = null;
    current = null;
    return getGuest();
  }
  return guest;
}

/** The shared kernel handle (see getGuest() for the host-side /work file system). */
export async function getKernel(): Promise<KernelHandle> {
  return (await getGuest()).vm;
}

/** Ask the guest to flush its disks and stop it. Safe to call when nothing runs. */
export async function shutdownKernel(): Promise<void> {
  const booting = pending;
  const running = current;
  pending = null;
  current = null;
  provisioned = false;
  bootAbort?.abort();
  try {
    if (booting || running) {
      const guest = running ?? (booting ? await booting : null);
      if (guest) {
        await guest.vm.sync({ timeout: 5_000 }).catch(() => false);
        await guest.vm.stop().catch(() => undefined);
      }
    }
  } catch {
    /* the boot failed; nothing to stop */
  } finally {
    inlineDisk?.detach();
    inlineDisk = null;
  }
}

/**
 * The 9p mount cache reuses lookups for up to a second, so a file the host
 * rewrote right after the guest read it can be seen with its old content.
 * Wait out the window only when runs are back to back.
 */
export function noteGuestRead(): void {
  lastGuestRead = Date.now();
}

export async function waitForMountCache(): Promise<void> {
  if (!lastGuestRead) return;
  const remaining = MOUNT_CACHE_MS - (Date.now() - lastGuestRead);
  if (remaining > 0) await sleep(remaining);
}

/** Run the provisioning script once per boot. Failures are logged, not fatal. */
export async function ensureProvisioned(guest: VmGuest): Promise<void> {
  if (provisioned) return;
  provisioned = true;
  try {
    const result = await guest.vm.exec('sh', ['-c', PROVISION_SCRIPT], { cwd: WORK_DIR });
    if (result.exitCode !== 0) {
      log(`provisioning exited ${result.exitCode}: ${(result.stderr || result.stdout).trim()}`);
    }
    await guest.vm.sync({ timeout: 5_000 }).catch(() => false);
  } catch (err) {
    provisioned = false;
    log(`provisioning failed (continuing): ${errorMessage(err)}`);
  }
}

/**
 * Boots the shared guest in the background and runs one trivial command.
 *
 * The first use of the guest pays for the boot and for the guest's first
 * command (the process spawn is the expensive part; later commands are
 * milliseconds). Doing both ahead of time moves that cost off the first run,
 * debug session or language server request. Failures stay silent: the next
 * real use boots (and reports) it again.
 */
export async function preloadGuest(): Promise<void> {
  try {
    const guest = await getGuest();
    await guest.vm.exec('true', [], { cwd: WORK_DIR });
  } catch {
    /* the first real use reports the failure */
  }
}

function canUseWorker(): boolean {
  return typeof Worker !== 'undefined';
}

/**
 * A serializable network spec: the guest's plain HTTP to APT_HOST is answered
 * by the page's fetch() from the local package mirror. In development the
 * Vite server also hosts a Wisp proxy, so the guest can reach the network;
 * production builds are static and only the mirror route exists.
 *
 * `VITE_VM_OFFLINE=1` drops the dev-only Wisp server as well, so a guest built
 * from the fat image (which already has every package) has no network path at
 * all. The mirror route stays: it is same-origin and only used if a package is
 * missing.
 */
function guestNet(): NetSpec {
  const origin = globalThis.location?.origin ?? '';
  const host = globalThis.location?.host;
  const offline = import.meta.env.VITE_VM_OFFLINE === '1';
  const servers = !offline && import.meta.env.DEV && host ? [`ws://${host}/wisp`] : [];
  return {
    kind: 'net',
    backend: { kind: 'wisp', servers, routes: { [APT_HOST]: `${origin}${APT_ORIGIN}` } },
  };
}

function dataDisk(backend: 'opfs' | 'idb', version: string): DataDiskSpec {
  return {
    kind: 'data',
    template: 'bundled',
    backend,
    name: DATA_DISK_NAME,
    version,
    size: DATA_DISK_SIZE,
  };
}

/**
 * The data disk's store version. The disk is the writable overlay over the
 * distro image, so a saved overlay must not outlive the image it was made
 * from: an old deletion leaves a whiteout that hides a file the new image
 * ships, and an upgraded package shadows the image's copy. The guest then
 * misses programs that are provably in the image. Keying the store by the
 * image's content version starts a fresh overlay whenever the image changes.
 */
function dataDiskVersion(distroVersion: string | undefined): string {
  return distroVersion ? `v1-${distroVersion}` : 'v1';
}

/**
 * Guest CPUs for the worker boot: half the device's threads, up to four, so a
 * language server and a run or debug have cores of their own instead of
 * time-slicing one emulated CPU. `VITE_VM_CPUS` pins the count (`1` for a
 * baseline profile). The inline fallback stays at one CPU: a page's main
 * thread may not start CPU threads (unkernel's `webCpuBlocker`).
 */
function cpuCount(): number | undefined {
  const value = Number(import.meta.env.VITE_VM_CPUS);
  if (Number.isInteger(value) && value > 0) return value;
  if (webCpuBlocker({ worker: true })) return undefined;
  const threads = navigator.hardwareConcurrency || 2;
  return Math.max(2, Math.min(4, Math.floor(threads / 2)));
}

/**
 * Guest RAM in MiB. unkernel's device-aware default is 2 GiB on a desktop and
 * less on a phone; Linux fills free RAM with page cache as the guest reads
 * files and WASM memory never shrinks, so the size is the tab's high-water
 * mark. `VITE_VM_RAM` overrides it (1536 still runs every registered server
 * and trims the tab); unset keeps unkernel's default.
 */
function guestMemoryMiB(): number {
  const value = Number(import.meta.env.VITE_VM_RAM);
  if (Number.isInteger(value) && value > 0) return value;
  return autoMemoryMiB().mib;
}

/**
 * Optional guest sampling profiler, for profiling the emulator from the
 * harness (`VITE_VM_PROFILE=1`); unset in normal builds.
 */
function profileOption(): ProfileOptions | undefined {
  const value = (import.meta.env.VITE_VM_PROFILE as string | undefined)?.trim();
  return value ? {} : undefined;
}

/** A one-line description of a boot progress event, for the timeline. */
function progressDetail(progress: BootProgress): string | undefined {
  if (progress.stage === 'worker') return `jspi=${progress.jspi}`;
  if (progress.stage === 'compiled') return `ms=${Math.round(progress.ms)}`;
  if (progress.stage === 'download') {
    const { loaded, total } = progress;
    return total ? `${loaded}/${total}` : `${loaded}`;
  }
  if (progress.stage === 'memory') return `${progress.mib}MiB`;
  return undefined;
}

function recordBootStage(stage: string, detail?: string): void {
  const last = bootTimeline[bootTimeline.length - 1];
  // A download reports every chunk; keep one entry for the whole transfer.
  if (stage === 'download' && last?.stage === 'download') {
    last.detail = detail;
    return;
  }
  bootTimeline.push({ stage, at: performance.now(), detail });
}

// Inline fallbacks keep the compiled kernel and the opened data disk for the
// page session: compiling the kernel twice is expensive, and the data disk
// holds a one-tab lock that should not be dropped and retaken on every boot.
let inlineKernel: Promise<{ module: WebAssembly.Module; template?: Uint8Array }> | null = null;
let inlineDisk: CowDisk | null = null;

function inlineBootAssets(
  kernelUrl: string,
): Promise<{ module: WebAssembly.Module; template?: Uint8Array }> {
  if (!inlineKernel) {
    inlineKernel = loadKernelModule(kernelUrl)
      .then((module) => ({ module, template: bundledBoot(module).datadisk }))
      .catch((err: unknown) => {
        inlineKernel = null;
        throw err;
      });
  }
  return inlineKernel;
}

async function inlineDiskFor(
  template: Uint8Array | undefined,
  version: string,
): Promise<CowDisk | undefined> {
  if (inlineDisk) return inlineDisk;
  if (!template) return undefined;
  try {
    inlineDisk = await openDataDisk({
      template,
      backend: 'idb',
      name: DATA_DISK_NAME,
      version,
    });
  } catch (err) {
    log(`data disk unavailable (running without persistence): ${errorMessage(err)}`);
  }
  return inlineDisk ?? undefined;
}

async function bootGuest(): Promise<VmGuest> {
  const abort = new AbortController();
  bootAbort = abort;
  try {
    return await bootGuestWith(abort.signal);
  } finally {
    if (bootAbort === abort) bootAbort = null;
  }
}

async function bootGuestWith(signal: AbortSignal): Promise<VmGuest> {
  bootTimeline.length = 0;
  recordBootStage('boot');
  const support = await checkVmSupport();
  if (!support.ok) throw new VmSupportError(support.problems);

  const assets = await resolveVmAssets();
  const diskVersion = dataDiskVersion(assets.distroVersion);

  const work = new MemoryFs();
  work.mkdirp('/.codebro');
  const mounts = { [WORK_DIR]: work };
  const onProgress = (progress: BootProgress): void => {
    recordBootStage(progress.stage, progressDetail(progress));
    log(`boot: ${progress.stage}`);
  };
  const profile = profileOption();

  try {
    if (canUseWorker()) {
      try {
        // In the kernel's worker the data disk spec is built by the worker
        // itself (openDataDisk there), which is the only place OPFS works.
        const cpus = cpuCount();
        const vm = await createKernel({
          kernel: assets.kernelUrl,
          distro: assets.distroUrl,
          mounts,
          net: guestNet(),
          worker: true,
          disks: [dataDisk('opfs', diskVersion)],
          cpus,
          memoryMiB: guestMemoryMiB(),
          profile,
          onProgress,
          log,
          signal,
        });
        return finishBoot(vm, work, true);
      } catch (err) {
        if (signal.aborted || !canBootInline(err)) throw err;
        log(`worker boot failed, retrying inline: ${errorMessage(err)}`);
      }
    }

    // Inline fallback: open the data disk on this thread (IndexedDB; OPFS
    // needs a dedicated worker) and hand the compiled module to the kernel so
    // it is not downloaded and compiled twice.
    const { module, template } = await inlineBootAssets(assets.kernelUrl);
    const disk = await inlineDiskFor(template, diskVersion);
    const vm = await createKernel({
      kernel: module,
      distro: assets.distroUrl,
      mounts,
      net: guestNet(),
      worker: false,
      disks: disk ? [disk] : [],
      memoryMiB: guestMemoryMiB(),
      profile,
      onProgress,
      log,
      signal,
    });
    return finishBoot(vm, work, false);
  } catch (err) {
    if (err instanceof VmAssetError) throw err;
    const stage = err instanceof BootError ? ` (${err.stage})` : '';
    throw new VmBootError(
      `The Linux guest failed to boot${stage}: ${errorMessage(err)}`,
      'Check that /vm/unkernel.wasm and the distro image are reachable (public/vm/README.md), ' +
        'that this browser supports JSPI, and that no other tab holds the VM data disk.',
    );
  }
}

function finishBoot(vm: KernelHandle, work: MemoryFs, worker: boolean): VmGuest {
  recordBootStage('ready', worker ? 'worker' : 'inline');
  exposeKernel(vm);
  const guest: VmGuest = { vm, work, worker, dead: false };
  vm.exited
    .then((result) => {
      guest.dead = true;
      if (current === guest) {
        current = null;
        pending = null;
        provisioned = false;
      }
      log(`guest exited: ${result.kind} ${result.code}`);
    })
    .catch(() => {
      guest.dead = true;
    });
  return guest;
}

/**
 * Handle on the kernel for the Playwright app tests: they stop the guest or
 * kill a language server to prove the LSP supervisor recovers. Vite replaces
 * `import.meta.env.DEV` with false in production, so the app build drops this
 * entirely. The e2e preview build is a production bundle too, but it is driven
 * by the same tests, so its own mode keeps the handle.
 */
function exposeKernel(vm: KernelHandle): void {
  if (import.meta.env.DEV || import.meta.env.MODE === 'e2e-preview') {
    (globalThis as typeof globalThis & { __codebroVm?: KernelHandle }).__codebroVm = vm;
  }
}

/** Missing assets fail the same way inline; a worker-specific support error may not. */
function canBootInline(err: unknown): boolean {
  if (err instanceof VmAssetError) return false;
  if (err instanceof BootError) return err.stage !== 'download';
  return true;
}
