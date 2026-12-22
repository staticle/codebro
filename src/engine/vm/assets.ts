/**
 * VM asset resolution.
 *
 * The kernel and the distro image are large and gitignored; they live in
 * `public/vm` (see `public/vm/README.md`):
 *
 *   /vm/unkernel.wasm      the kernel + base initramfs
 *   /vm/<name>.erofs       the distro image
 *   /vm/distros.json       { default, files, versions } (written by the VM scripts)
 *
 * `VITE_KERNEL_URL` and `VITE_DISTRO_URL` override the defaults. Everything
 * here is lazy: nothing touches `fetch` or the DOM at module load.
 */
import { errorMessage } from './util';

const DEFAULT_KERNEL_URL = '/vm/unkernel.wasm';
const DEFAULT_DISTRO_INDEX_URL = '/vm/distros.json';

const ASSET_HINT =
  'Run `UNKERNEL_DISTRO_URL=<distro image URL> npm run fetch:vm` to install the VM ' +
  'assets, or set VITE_KERNEL_URL / VITE_DISTRO_URL (see public/vm/README.md).';

export class VmAssetError extends Error {
  readonly hint: string;

  constructor(message: string, hint: string = ASSET_HINT) {
    super(message);
    this.name = 'VmAssetError';
    this.hint = hint;
  }
}

interface VmAssets {
  kernelUrl: string;
  distroUrl: string;
  /** Content version of the distro image, when the index records one. */
  distroVersion?: string;
}

/** The subset of distros.json this app understands (the VM scripts' shape). */
interface DistroIndexJson {
  default?: string;
  files?: Record<string, string>;
  /**
   * Short content hash per asset. Appended as `?v=` so a rebuilt image is a
   * new cache entry: /vm/* is served immutable for a year.
   */
  versions?: Record<string, string>;
  /** The SDK's own richer index shape, accepted as a fallback. */
  distros?: Array<{ name: string; file: string }>;
}

/** Kernel and distro URLs for this page, from env overrides or /vm/distros.json. */
export async function resolveVmAssets(): Promise<VmAssets> {
  const envKernel = (import.meta.env.VITE_KERNEL_URL as string | undefined)?.trim();
  const envDistro = (import.meta.env.VITE_DISTRO_URL as string | undefined)?.trim();
  // The index also carries the content versions that keep the immutable
  // /vm/* cache fresh, so it is read whenever one of the URLs is unset.
  const index = envKernel && envDistro ? undefined : await fetchDistroIndex();
  const kernelUrl = envKernel || versioned(DEFAULT_KERNEL_URL, index?.versions?.unkernel);
  // An explicit distro URL names an image the index knows nothing about.
  const distro = envDistro ? { url: envDistro } : distroFromIndex(index ?? {});
  return { kernelUrl, distroUrl: distro.url, distroVersion: distro.version };
}

/** Appends the asset's content version, so an immutable cache is never stale. */
function versioned(url: string, version: string | undefined): string {
  if (!version || url.includes('?')) return url;
  return `${url}?v=${encodeURIComponent(version)}`;
}

function distroFromIndex(index: DistroIndexJson): { url: string; version?: string } {
  const picked = pickDistro(index);
  if (!picked) {
    throw new VmAssetError(`${DEFAULT_DISTRO_INDEX_URL} does not name a distro image.`);
  }
  const version = picked.name ? index.versions?.[picked.name] : undefined;
  return { url: versioned(toVmUrl(picked.file), version), version };
}

async function fetchDistroIndex(): Promise<DistroIndexJson> {
  let response: Response;
  try {
    response = await fetch(DEFAULT_DISTRO_INDEX_URL, { cache: 'no-cache' });
  } catch (err) {
    throw new VmAssetError(`Could not load ${DEFAULT_DISTRO_INDEX_URL}: ${errorMessage(err)}`);
  }
  if (!response.ok) {
    throw new VmAssetError(`Could not load ${DEFAULT_DISTRO_INDEX_URL} (HTTP ${response.status}).`);
  }
  try {
    return (await response.json()) as DistroIndexJson;
  } catch {
    throw new VmAssetError(
      `${DEFAULT_DISTRO_INDEX_URL} is not valid JSON (is the dev server serving index.html?).`,
    );
  }
}

/** A distro entry: the file to serve and the name its version is keyed by. */
interface PickedDistro {
  name?: string;
  file: string;
}

function pickDistro(index: DistroIndexJson): PickedDistro | undefined {
  return pickFromFiles(index) ?? pickFromDistros(index);
}

/** The `{ default, files }` shape written by the VM scripts. */
function pickFromFiles(index: DistroIndexJson): PickedDistro | undefined {
  if (!index.files) return undefined;
  if (index.default && index.files[index.default]) {
    return { name: index.default, file: index.files[index.default] };
  }
  const [name, file] = Object.entries(index.files)[0] ?? [];
  return file ? { name, file } : undefined;
}

/** The SDK's own `{ distros: [{ name, file }] }` shape. */
function pickFromDistros(index: DistroIndexJson): PickedDistro | undefined {
  const distros = index.distros;
  if (!distros?.length) return undefined;
  const named = index.default ? distros.find((entry) => entry.name === index.default) : undefined;
  return named ?? distros[0];
}

function toVmUrl(file: string): string {
  if (/^(?:https?:)?\/\//.test(file) || file.startsWith('/')) return file;
  return `/vm/${file.replace(/^\.?\//, '')}`;
}

interface ProbeEntry {
  at: number;
  exists: Promise<boolean>;
}

const PROBE_TTL_MS = 60_000;
const probes = new Map<string, ProbeEntry>();

/**
 * Whether an asset is actually served at `url`. Cached briefly: it HEADs the
 * URL and verifies it is not an SPA fallback (HTML), falling back to a ranged
 * GET when HEAD is not allowed.
 */
export function vmAssetExists(url: string, kind: 'wasm' | 'erofs'): Promise<boolean> {
  const cached = probes.get(url);
  const now = Date.now();
  if (cached && now - cached.at < PROBE_TTL_MS) return cached.exists;
  const entry: ProbeEntry = { at: now, exists: probeAsset(url, kind) };
  probes.set(url, entry);
  return entry.exists;
}

async function probeAsset(url: string, kind: 'wasm' | 'erofs'): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  if (await probeHead(url)) return true;
  return probeRange(url, kind);
}

async function probeHead(url: string): Promise<boolean> {
  try {
    const head = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    return head.ok && !isHtml(head);
  } catch {
    return false;
  }
}

async function probeRange(url: string, kind: 'wasm' | 'erofs'): Promise<boolean> {
  const head = await readFirstBytes(url, 16);
  if (!head) return false;
  return kind === 'wasm' ? looksLikeWasm(head) : looksLikeGuestImage(head);
}

/** The first bytes of a URL, or undefined when it is missing, HTML or unreadable. */
async function readFirstBytes(url: string, count: number): Promise<Uint8Array | undefined> {
  try {
    const response = await fetch(url, {
      headers: { Range: `bytes=0-${count - 1}` },
      cache: 'no-store',
    });
    if (!response.ok && response.status !== 206) return undefined;
    if (isHtml(response)) return undefined;
    const reader = response.body?.getReader();
    if (!reader) return undefined;
    const { value } = await reader.read();
    await reader.cancel().catch(() => undefined);
    return value;
  } catch {
    return undefined;
  }
}

function isHtml(response: Response): boolean {
  return (response.headers.get('content-type') ?? '').toLowerCase().includes('text/html');
}

function looksLikeWasm(bytes: Uint8Array): boolean {
  // WebAssembly magic: \0asm
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x00 &&
    bytes[1] === 0x61 &&
    bytes[2] === 0x73 &&
    bytes[3] === 0x6d
  );
}

function looksLikeGuestImage(bytes: Uint8Array): boolean {
  // The erofs superblock is further in; the SPA fallback is HTML, which starts with '<'.
  return bytes.length >= 4 && bytes[0] !== 0x3c;
}
