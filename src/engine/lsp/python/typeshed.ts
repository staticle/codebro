/**
 * Reads the Python standard library stubs out of a typeshed-fallback zip.
 *
 * Pyright in the browser has no Python installation to read a stdlib from; it
 * resolves standard library imports through typeshed, which the worker mounts
 * into pyright's in-memory file system. The zip is fetched into
 * public/wasm/pyright (see scripts/wasm-assets.json) and inflated here with the
 * platform's DecompressionStream, so reading it costs no extra dependency.
 *
 * Only `stdlib/` is mounted: the third-party `stubs/` tree describes packages a
 * browser practice buffer cannot import anyway, and leaving it out keeps the
 * one-time mount at ~2.3 MB instead of ~9.6 MB.
 */

/** Zip record signatures (APPNOTE 4.3.7). */
const END_OF_CENTRAL_DIRECTORY = 0x06054b50;
const CENTRAL_DIRECTORY_ENTRY = 0x02014b50;
const LOCAL_FILE_HEADER = 0x04034b50;
/** Fixed size of the end-of-central-directory record, without its comment. */
const EOCD_SIZE = 22;
/** A zip comment is at most 64 KiB, so the record is within that of the end. */
const MAX_COMMENT = 0xffff;
/** Compression methods: stored and deflate. */
const STORED = 0;
const DEFLATED = 8;

function u16(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function u32(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

/** Offset of the end-of-central-directory record, or -1 when it is missing. */
function findEndOfCentralDirectory(view: DataView): number {
  const last = view.byteLength - EOCD_SIZE;
  for (let offset = last; offset >= Math.max(0, last - MAX_COMMENT); offset -= 1) {
    if (u32(view, offset) === END_OF_CENTRAL_DIRECTORY) return offset;
  }
  return -1;
}

async function inflateRaw(data: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * Every `stdlib/` file of the zip as `text`, keyed by `<root>/<entry name>`.
 * The zip is read from its central directory, so the file order inside the
 * archive does not matter; entries are inflated one at a time.
 */
export async function loadTypeshed(
  url: string,
  root: string,
): Promise<Record<string, string>> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Could not fetch typeshed from ${url}: ${response.status} ${response.statusText}. ` +
        `Run 'npm run fetch:wasm -- pyright' to download the pinned assets.`,
    );
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = findEndOfCentralDirectory(view);
  if (end < 0) throw new Error(`typeshed zip at ${url} has no end-of-central-directory record`);
  const count = u16(view, end + 10);
  let offset = u32(view, end + 16);
  const decoder = new TextDecoder();
  const files: Record<string, string> = {};
  for (let index = 0; index < count; index += 1) {
    if (u32(view, offset) !== CENTRAL_DIRECTORY_ENTRY) {
      throw new Error(`typeshed zip at ${url}: bad central directory entry ${index}`);
    }
    const method = u16(view, offset + 10);
    const compressedSize = u32(view, offset + 20);
    const nameLength = u16(view, offset + 28);
    const extraLength = u16(view, offset + 30);
    const commentLength = u16(view, offset + 32);
    const localOffset = u32(view, offset + 42);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    offset += 46 + nameLength + extraLength + commentLength;
    if (!name.startsWith('stdlib/') || name.endsWith('/')) continue;
    if (u32(view, localOffset) !== LOCAL_FILE_HEADER) {
      throw new Error(`typeshed zip at ${url}: bad local header for ${name}`);
    }
    // The local header's name and extra lengths can differ from the central
    // one (extra fields are per-header), so the data offset is read there.
    const start =
      localOffset + 30 + u16(view, localOffset + 26) + u16(view, localOffset + 28);
    const data = bytes.subarray(start, start + compressedSize);
    if (method === STORED) {
      files[`${root}/${name}`] = decoder.decode(data);
    } else if (method === DEFLATED) {
      files[`${root}/${name}`] = decoder.decode(await inflateRaw(data));
    } else {
      throw new Error(`typeshed zip at ${url}: unsupported compression method ${method} for ${name}`);
    }
  }
  return files;
}
