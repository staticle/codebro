#!/usr/bin/env node
/**
 * Downloads company logos from LeetCode's CDN for every company in the problem
 * corpus, then writes the app's icon manifest.
 *
 * LeetCode serves the logos referenced by its problemset page from
 * `assets.leetcode.com`; the page embeds them as `companyTags[].coverUrl`. The
 * page itself sits behind bot protection, so when the live fetch is blocked the
 * script falls back to the Wayback Machine snapshot. A saved page can be passed
 * with `--html` instead of any network fetch.
 *
 * Usage:
 *   node scripts/fetch-company-icons.mjs [--html file] [--source url] [--force]
 *
 * Output:
 *   public/companies/<company>.png      (64x64 when ImageMagick is available)
 *   src/data/company-icons.generated.ts
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROBLEMS = path.join(ROOT, 'src/data/problems');
const ICONS = path.join(ROOT, 'public/companies');
const MANIFEST = path.join(ROOT, 'src/data/company-icons.generated.ts');
const LEETCODE = 'https://leetcode.com/problemset/';
const WAYBACK_API = 'http://archive.org/wayback/available?url=leetcode.com/problemset/';
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

function fail(message) {
  throw new Error(message);
}

/** A company name reduced to a filename-safe slug. */
function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** A name with case, spaces and punctuation removed, for cross-source matching. */
function normalize(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/** Every company that appears in the ingested problem files. */
async function corpusCompanies() {
  const names = new Set();
  for (const entry of await readdir(PROBLEMS, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const problem = JSON.parse(await readFile(path.join(PROBLEMS, entry.name), 'utf8'));
    for (const company of problem.companies ?? []) names.add(company);
  }
  return [...names].sort((left, right) => left.localeCompare(right));
}

/** The index of the `]` closing the array that starts at `from`, or -1. */
function arrayEnd(source, from) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = from; index < source.length; index += 1) {
    const char = source[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '[') depth += 1;
    else if (char === ']' && --depth === 0) return index;
  }
  return -1;
}

/** The `companyTags` array embedded in the problemset page's flight data. */
function companyTags(html) {
  const marker = '"companyTags":[';
  const start = html.indexOf(marker);
  if (start < 0) fail('no companyTags array in the problemset page');
  const from = start + marker.length - 1;
  const end = arrayEnd(html, from);
  if (end < 0) fail('unterminated companyTags array');
  return JSON.parse(html.slice(from, end + 1));
}

async function get(url) {
  const response = await fetch(url, { headers: { 'user-agent': USER_AGENT } });
  if (!response.ok) fail(`${response.status} ${url}`);
  return response;
}

/** The problemset HTML from `--html`, the live page, or the Wayback snapshot. */
async function problemsetHtml(options) {
  if (options.html) return readFile(options.html, 'utf8');
  try {
    return await (await get(options.source)).text();
  } catch (error) {
    console.warn(`[icons] ${error.message}; trying the Wayback Machine`);
  }
  const snapshot = JSON.parse(await (await get(WAYBACK_API)).text());
  const url = snapshot?.archived_snapshots?.closest?.url;
  if (!url) fail('no Wayback snapshot of the problemset page');
  return (await get(url)).text();
}

/** Drops the Wayback rewrite prefix, leaving the original CDN URL. */
function originalUrl(url) {
  return url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+(?:im_)?\//, '');
}

/** ImageMagick is optional: without it the original file is kept. */
function hasImageMagick() {
  try {
    execFileSync('magick', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/** Downloads one logo, resizing it to a 64px PNG when ImageMagick exists. */
async function download(company, coverUrl, resize) {
  const slug = slugify(company);
  const existing = await readdir(ICONS).catch(() => []);
  const present = existing.find((name) => name.replace(/\.[^.]+$/, '') === slug);
  if (present) return `/companies/${present}`;

  const source = originalUrl(coverUrl);
  let response;
  try {
    response = await get(source);
  } catch {
    // The CDN may have dropped an old upload; the archived copy still has it.
    response = await get(coverUrl);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const original = path.extname(new URL(source).pathname) || '.png';
  const raw = path.join(ICONS, `${slug}${original}`);
  await writeFile(raw, bytes);
  if (!resize) return `/companies/${path.basename(raw)}`;
  const png = path.join(ICONS, `${slug}.png`);
  execFileSync('magick', [
    raw,
    '-resize',
    '64x64',
    '-background',
    'none',
    '-gravity',
    'center',
    '-extent',
    '64x64',
    png,
  ]);
  if (png !== raw) await rm(raw, { force: true });
  return `/companies/${path.basename(png)}`;
}

/** Runs `task` over `items` with at most `limit` in flight. */
async function mapLimit(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await task(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

function parseCli(argv) {
  const options = { html: undefined, source: LEETCODE, force: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--html') {
      const value = argv[(index += 1)];
      if (!value) fail('--html needs a file');
      options.html = path.resolve(value);
    } else if (arg === '--source') {
      const value = argv[(index += 1)];
      if (!value) fail('--source needs a URL');
      options.source = value;
    } else if (arg === '--force') options.force = true;
    else fail(`unknown option ${arg}`);
  }
  return options;
}

async function main() {
  const options = parseCli(process.argv.slice(2));
  await mkdir(ICONS, { recursive: true });
  if (options.force) {
    for (const entry of await readdir(ICONS)) await rm(path.join(ICONS, entry), { force: true });
  }
  const companies = await corpusCompanies();
  const tags = companyTags(await problemsetHtml(options));
  const byName = new Map();
  for (const tag of tags) {
    byName.set(normalize(tag.name), tag);
    byName.set(normalize(tag.slug), tag);
  }
  const matched = companies.map((company) => ({
    company,
    tag: byName.get(normalize(company)),
  }));
  const missing = matched.filter((entry) => !entry.tag).map((entry) => entry.company);
  if (missing.length) console.warn(`[icons] no LeetCode tag for: ${missing.join(', ')}`);
  const resize = hasImageMagick();
  if (!resize) console.warn('[icons] ImageMagick not found; keeping the original images');

  const withIcon = matched.filter(
    ({ tag }) => tag && !tag.coverUrl.includes('default_company_favorite_cover'),
  );
  const manifest = {};
  await mapLimit(withIcon, 8, async ({ company, tag }) => {
    try {
      manifest[company] = await download(company, tag.coverUrl, resize);
    } catch (error) {
      console.warn(`[icons] ${company}: ${error.message}`);
    }
  });
  const placeholders = matched.length - withIcon.length;
  if (placeholders) console.log(`[icons] ${placeholders} companies have no LeetCode logo`);

  const kept = new Set(Object.values(manifest).map((url) => path.basename(url)));
  for (const entry of await readdir(ICONS)) {
    if (!kept.has(entry)) await rm(path.join(ICONS, entry), { force: true });
  }
  const sorted = Object.fromEntries(
    Object.entries(manifest).sort(([left], [right]) => left.localeCompare(right)),
  );
  await writeFile(
    MANIFEST,
    [
      '// Generated by scripts/fetch-company-icons.mjs - do not edit.',
      'export const COMPANY_ICONS: Record<string, string> = {',
      ...Object.entries(sorted).map(([name, url]) => `  ${JSON.stringify(name)}: ${JSON.stringify(url)},`),
      '};',
      '',
    ].join('\n'),
  );
  console.log(`[icons] ${Object.keys(sorted).length}/${companies.length} companies -> ${path.relative(ROOT, MANIFEST)}`);
  if (existsSync(ICONS)) console.log(`[icons] images -> ${path.relative(ROOT, ICONS)}`);
}

main().catch((error) => {
  console.error(`[icons] ${error.message}`);
  process.exitCode = 1;
});
