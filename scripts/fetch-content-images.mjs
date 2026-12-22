#!/usr/bin/env node
/**
 * Downloads the images that problem statements and lessons embed from other
 * hosts and rewrites the JSON sources to serve them from `public/media`.
 *
 * The app runs with `Cross-Origin-Embedder-Policy: require-corp` (the VM needs
 * SharedArrayBuffer), so an image from another origin is blocked unless it
 * sends a CORP header. LeetCode's CDNs do not, and the statements link their
 * diagrams there. A same-origin copy fixes the page and stops the app from
 * depending on those hosts at runtime.
 *
 * Every `![alt](https://...)` target becomes `/media/<path>`; the JSON
 * file keeps its formatting because only the target span is replaced. The
 * script is idempotent: local targets are skipped and an already downloaded
 * file is reused.
 *
 * Usage:
 *   node scripts/fetch-content-images.mjs [file|dir ...] [--check]
 *
 * Without inputs it scans `problems/` and `src/data/learn/`. `--check` only
 * reports the remaining external images and exits non-zero when there are any.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MEDIA = path.join(ROOT, 'public/media');
const DEFAULT_INPUTS = ['problems', 'src/data/learn'];
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const IMAGE_EXTENSIONS = new Set(['.avif', '.bmp', '.gif', '.ico', '.jpeg', '.jpg', '.png', '.svg', '.webp']);
const CONTENT_EXTENSIONS = new Map([
  ['image/avif', '.avif'],
  ['image/bmp', '.bmp'],
  ['image/gif', '.gif'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/svg+xml', '.svg'],
  ['image/webp', '.webp'],
]);

function fail(message) {
  throw new Error(message);
}

/** Every JSON file under a file or directory input, in a stable order. */
async function jsonFiles(input) {
  const info = await stat(input).catch(() => null);
  if (!info) fail(`${path.relative(ROOT, input)} does not exist`);
  if (info.isFile()) return [input];
  const entries = await readdir(input, { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .sort((left, right) => left.name.localeCompare(right.name))
      .map((entry) => {
        const full = path.join(input, entry.name);
        if (entry.isDirectory()) return jsonFiles(full);
        return entry.isFile() && entry.name.endsWith('.json') ? [full] : [];
      }),
  );
  return nested.flat();
}

/**
 * The end of a markdown link destination starting at `from` (exclusive), or
 * -1. A destination is `<...>` or text with balanced parentheses.
 */
function destinationEnd(text, from) {
  if (text[from] === '<') {
    const close = text.indexOf('>', from + 1);
    return close < 0 ? -1 : close + 1;
  }
  let depth = 1;
  for (let index = from; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    else if (text[index] === ')' && --depth === 0) return index;
  }
  return -1;
}

/**
 * The `![alt](target)` occurrences of a text. The alt text may not contain a
 * bracket or a newline, which keeps code such as `![i][j]` from matching.
 */
function imageTargets(text) {
  const found = [];
  const label = /!\[[^[\]\n]*\]\(/g;
  for (let match = label.exec(text); match; match = label.exec(text)) {
    const from = match.index + match[0].length;
    const to = destinationEnd(text, from);
    if (to < 0) continue;
    found.push({ from, to, target: text.slice(from, to) });
    label.lastIndex = to;
  }
  return found;
}

/** The URL of a target, dropping the angle brackets markdown allows. */
function targetUrl(target) {
  return target.replace(/^</, '').replace(/>$/, '').trim();
}

function isRemote(url) {
  return /^https?:\/\//i.test(url);
}

function shortHash(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 8);
}

/** One URL path segment reduced to characters that are safe in a file and a URL. */
function safeSegment(segment) {
  let decoded = segment;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    // A malformed escape stays as written.
  }
  const cleaned = decoded.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+$/, '_');
  return cleaned || '_';
}

/**
 * The path of an image under public/media, relative to it. The host is not
 * part of the layout and neither are directories named after LeetCode
 * (`assets.leetcode.com`, `leetcode@main`): the remaining path names the file.
 */
function mediaPath(url) {
  const parsed = new URL(url);
  const parts = parsed.pathname.split('/').filter(Boolean).map(safeSegment);
  if (!parts.length || parsed.pathname.endsWith('/')) parts.push('index');
  let name = parts.pop();
  const directories = parts.filter((segment) => !/leetcode/i.test(segment));
  if (parsed.search) {
    // The same endpoint can encode different images in its query (LaTeX
    // renderers do), so the query gets a stable suffix.
    const extension = path.extname(name);
    const base = name.slice(0, name.length - extension.length);
    name = `${base || 'index'}-${shortHash(url)}${extension}`;
  }
  return path.join(...directories, name);
}

/** The app-facing URL of a media file. */
function publicUrl(relative) {
  return `/${['media', ...relative.split(path.sep)].join('/')}`;
}

/** The local path for every URL, made unique when sanitizing collides. */
function createClaims() {
  const byUrl = new Map();
  const owners = new Map();
  return {
    byUrl,
    claim(url) {
      if (byUrl.has(url)) return byUrl.get(url);
      let relative = mediaPath(url);
      for (let attempt = 0; owners.has(relative) && owners.get(relative) !== url; attempt += 1) {
        if (attempt > 5) fail(`cannot find a unique path for ${url}`);
        const extension = path.extname(relative);
        const base = relative.slice(0, relative.length - extension.length);
        relative = `${base}-${shortHash(url)}${extension}`;
      }
      owners.set(relative, url);
      byUrl.set(url, relative);
      return relative;
    },
  };
}

/** Fetch with a browser user agent and a few retries for transient failures. */
async function get(url, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'user-agent': USER_AGENT },
        redirect: 'follow',
      });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
  throw new Error(`${lastError?.message ?? 'request failed'} (${url})`);
}

/** Runs `task` over `items` with at most `limit` in flight. */
async function mapLimit(items, limit, task) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next];
      next += 1;
      await task(item);
    }
  });
  await Promise.all(workers);
}

/** Downloads each URL once and returns its app-facing URL. */
function createDownloader(claims) {
  const done = new Map();
  async function download(url) {
    const relative = claims.byUrl.get(url);
    const file = path.join(MEDIA, relative);
    if (existsSync(file)) return publicUrl(relative);

    const response = await get(url);
    const bytes = Buffer.from(await response.arrayBuffer());
    // Some CDNs put the real format behind an API extension (`svg.latex`) or
    // none at all; the response type names the file the browser can decode.
    let final = relative;
    if (!IMAGE_EXTENSIONS.has(path.extname(relative).toLowerCase())) {
      const type = (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
      const extension = CONTENT_EXTENSIONS.get(type);
      if (extension) {
        const current = path.extname(relative);
        final = `${current ? relative.slice(0, -current.length) : relative}${extension}`;
      }
    }
    await mkdir(path.dirname(path.join(MEDIA, final)), { recursive: true });
    await writeFile(path.join(MEDIA, final), bytes);
    console.log(`[media] ${url} -> ${publicUrl(final)}`);
    return publicUrl(final);
  }
  return (url) => {
    if (!done.has(url)) done.set(url, download(url));
    return done.get(url);
  };
}

function parseCli(argv) {
  const inputs = [];
  let check = false;
  for (const arg of argv) {
    if (arg === '--check') check = true;
    else if (arg.startsWith('--')) fail(`unknown option ${arg}`);
    else inputs.push(path.resolve(arg));
  }
  if (!inputs.length) inputs.push(...DEFAULT_INPUTS.map((input) => path.join(ROOT, input)));
  return { inputs, check };
}

/** The files with external images, their spans, and the URLs they use. */
async function collectSources(files) {
  const sources = [];
  const urls = new Set();
  for (const file of files) {
    const text = await readFile(file, 'utf8');
    const spans = imageTargets(text)
      .map((span) => ({ ...span, url: targetUrl(span.target) }))
      .filter((span) => isRemote(span.url));
    if (!spans.length) continue;
    sources.push({ file, text, spans });
    for (const span of spans) urls.add(span.url);
  }
  return { sources, urls };
}

/** Lists the external images; the `--check` mode of the script. */
function reportExternal(sources, urls, fileCount) {
  if (!urls.size) {
    console.log(`[media] no external images in ${fileCount} files`);
    return;
  }
  for (const source of sources) {
    for (const span of source.spans) {
      console.error(`${path.relative(process.cwd(), source.file)}: ${span.url}`);
    }
  }
  console.error(`[media] ${urls.size} external images remain; run node scripts/fetch-content-images.mjs`);
  process.exitCode = 1;
}

/** Downloads every URL, returning the local URL of each success. */
async function downloadAll(urls, ensure) {
  const local = new Map();
  const failures = [];
  await mapLimit([...urls], 8, async (url) => {
    try {
      local.set(url, await ensure(url));
    } catch (error) {
      failures.push(error.message);
    }
  });
  return { local, failures };
}

/** Replaces the external targets of every source with their local URL. */
async function rewriteSources(sources, local) {
  let rewritten = 0;
  for (const { file, text, spans } of sources) {
    let output = '';
    let last = 0;
    for (const span of spans) {
      const replacement = local.get(span.url);
      if (!replacement) continue;
      output += text.slice(last, span.from) + replacement;
      last = span.to;
    }
    output += text.slice(last);
    if (output !== text) {
      await writeFile(file, output);
      rewritten += 1;
    }
  }
  return rewritten;
}

async function main() {
  const { inputs, check } = parseCli(process.argv.slice(2));
  const files = (await Promise.all(inputs.map(jsonFiles))).flat();
  const { sources, urls } = await collectSources(files);
  if (check) {
    reportExternal(sources, urls, files.length);
    return;
  }

  const claims = createClaims();
  for (const url of [...urls].sort()) claims.claim(url);
  const { local, failures } = await downloadAll(urls, createDownloader(claims));
  const rewritten = await rewriteSources(sources, local);

  console.log(
    `[media] ${local.size}/${urls.size} images in ${sources.length} files; ${rewritten} files rewritten`,
  );
  if (failures.length) {
    for (const failure of failures) console.error(`[media] ${failure}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`[media] ${error.message}`);
  process.exitCode = 1;
});
