// Reads and writes public/vm/distros.json, the mutable pointer to the VM
// assets.
//
// /vm/* is served with a year-long immutable cache (netlify.toml), so a
// rebuilt kernel or image under the same file name would never reach a
// browser that already downloaded the old one. The index therefore carries a
// short content hash per asset under `versions`; the app appends it as
// `?v=<version>` to the URL, and a changed file is a new cache entry.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** The index for `dir`, or an empty one when it does not exist yet. */
export function readIndex(dir) {
  const path = resolve(dir, 'distros.json');
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return {};
  }
}

export function writeIndex(dir, index) {
  writeFileSync(resolve(dir, 'distros.json'), `${JSON.stringify(index, null, 2)}\n`);
}

/** Records `version` as the cache-busting key for the asset `name`. */
function setVersion(index, name, version) {
  index.versions = { ...(index.versions ?? {}), [name]: version };
  return index;
}

/** Short content hash of a file: the cache key for its URL. */
function fileVersion(path) {
  return new Promise((ok, fail) => {
    const hash = createHash('sha256');
    createReadStream(path)
      .on('error', fail)
      .on('data', (chunk) => hash.update(chunk))
      .on('end', () => ok(hash.digest('hex').slice(0, 12)));
  });
}

/** Registers a distro's file name and, when it exists, its content version. */
export async function registerAsset(dir, index, name, file) {
  index.files = { ...(index.files ?? {}), [name]: file };
  const path = resolve(dir, file);
  if (existsSync(path)) setVersion(index, name, await fileVersion(path));
  return index;
}

/** Registers the kernel's content version (it is not a distro entry). */
export async function registerKernel(dir, index, file = 'unkernel.wasm') {
  const path = resolve(dir, file);
  if (existsSync(path)) setVersion(index, 'unkernel', await fileVersion(path));
  return index;
}

/** Recomputes every version from the files actually present in `dir`. */
export async function syncVersions(dir, index) {
  index.versions = {};
  await registerKernel(dir, index);
  for (const [name, file] of Object.entries(index.files ?? {})) {
    if (/^(?:https?:)?\/\//.test(file) || file.startsWith('/')) continue;
    const path = resolve(dir, file);
    if (existsSync(path)) setVersion(index, name, await fileVersion(path));
  }
  return index;
}
