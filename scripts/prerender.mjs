#!/usr/bin/env node
// Rewrites the built site into statically generated pages — no SSR at runtime,
// the output is plain files a static host serves:
//
//   - the fixed section pages (`/problemset`, the learn hubs, `/notes`,
//     `/bookmarks`) and every `/problems/<slug>/description` page ship their
//     markup in the document, so a visit (or a click on a problem row, which
//     is a plain document link) paints before any JavaScript runs;
//   - `dist/index.html` stays the clean Vite SPA shell with an empty `#root`:
//     static hosts serve it as the SPA fallback for every non-prerendered deep
//     link (a lesson, a DSA structure, a course track, ...), and rendering it
//     must not paint another page first;
//   - the prerendered home keeps emotion's critical styles and the app CSS
//     inlined, removing the two render-blocking requests; problem pages link
//     the built CSS file instead of repeating it thousands of times, and inline
//     only their own critical emotion styles;
//   - every prerendered document records the route it was rendered for in
//     `data-prerender`; src/main.tsx hydrates exactly that document on exactly
//     that route and renders fresh over the clean shell;
//   - routing otherwise stays with the app router (in-app navigation is
//     client-side; the route loaders fetch the same data on both sides).
//
// The problem pages render in batches, each in a fresh child process: the SSR
// module graph keeps every problem chunk it loads, so one process rendering
// all ~3600 pages runs out of heap. The parent renders the home once, then
// forks one child per batch. The documents are assembled from the source
// index.html template plus the built entry/CSS asset names, so running the
// script repeatedly is safe. Run after `vite build` (the `build` script chains
// it).
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'dist');
const scriptPath = fileURLToPath(import.meta.url);

function fail(message) {
  console.error(`[prerender] ${message}`);
  process.exit(1);
}

/** Pages per child process; each pays the SSR pipeline's cold start. */
const BATCH_SIZE = 300;

const slugs = readdirSync(resolve(root, 'src/data/problems'))
  .filter((name) => name.endsWith('.json'))
  .map((name) => name.slice(0, -'.json'.length));
if (slugs.length === 0) fail('src/data/problems has no problem files to prerender.');

/**
 * The fixed section pages, prerendered so every top-level route paints its
 * own page before any JavaScript runs; the marker proves the right page
 * rendered. Deep routes (a lesson, a structure, a track) stay on the clean
 * shell: they are click destinations whose chunks the page linking to them
 * already carries, and their bodies load after mount.
 */
const FIXED_PAGES = [
  { path: '/problemset', marker: 'Trending Companies' },
  { path: '/learning', marker: 'Open visualiser' },
  { path: '/learning/lessons', marker: 'Lessons' },
  { path: '/learning/courses', marker: 'DSA Roadmap' },
  { path: '/learning/dsa', marker: 'Stack (array)' },
  { path: '/notes', marker: 'Your notes, all in one place.' },
  { path: '/bookmarks', marker: 'Problems you saved for later.' },
];

const batchArg = process.argv.find((argument) => argument.startsWith('--batch='));

// The built entry script and the app CSS, taken from the build output.
const built = readFileSync(resolve(distDir, 'index.html'), 'utf8');
const entryTag = built.match(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/);
if (!entryTag) fail('dist/index.html has no module entry script.');
const assetsDir = resolve(distDir, 'assets');
const cssFile = readdirSync(assetsDir).find((name) => /^index-.*\.css$/.test(name));
if (!cssFile) fail('dist/assets has no index-*.css bundle.');
const appCss = readFileSync(resolve(assetsDir, cssFile), 'utf8');

// Assemble from the source template: head metadata and the built entry stay,
// #root carries the markup plus the route the document was rendered for.
const template = readFileSync(resolve(root, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) fail('the source index.html has no empty #root div.');

function assemble({ marker, html, styleTags, inlineCss }) {
  let doc = template.replace('<script type="module" src="/src/main.tsx"></script>', entryTag[0]);
  const head = inlineCss
    ? `    <style>\n${appCss}\n</style>\n    ${styleTags}\n  </head>`
    : `    <link rel="stylesheet" href="/assets/${cssFile}">\n    ${styleTags}\n  </head>`;
  doc = doc.replace('</head>', head);
  return doc.replace('<div id="root"></div>', `<div id="root" data-prerender="${marker}">${html}</div>`);
}

if (batchArg) {
  const [from, to] = batchArg.slice('--batch='.length).split('/').map(Number);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to <= from || to > slugs.length) {
    fail(`invalid batch range: ${batchArg}`);
  }
  await renderBatch(from, to);
} else {
  await renderFixedPages();
  const batches = Math.ceil(slugs.length / BATCH_SIZE);
  // Each batch is a fresh child paying the SSR pipeline's cold start, so the
  // batches run as a small pool instead of one long serial chain: the cold
  // starts overlap and the wall clock drops to roughly a third. Four at a
  // time keeps the peak heap comfortable on 4-vCPU runners.
  const concurrency = Math.max(1, Math.min(Number(process.env.PRERENDER_CONCURRENCY ?? 4), batches));
  let next = 0;
  const failures = [];
  const runBatch = (from, to) =>
    new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [scriptPath, `--batch=${from}/${to}`], { stdio: 'inherit' });
      child.on('error', reject);
      child.on('exit', (code) =>
        code === 0 ? resolve() : reject(new Error(`problem page batch ${from}-${to - 1} failed (${code})`)),
      );
    });
  const worker = async () => {
    while (next < batches) {
      const batch = next;
      next += 1;
      const from = batch * BATCH_SIZE;
      try {
        await runBatch(from, Math.min(from + BATCH_SIZE, slugs.length));
      } catch (error) {
        failures.push(error.message);
        return;
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  if (failures.length > 0) fail(failures[0]);
  console.log(`[prerender] wrote ${slugs.length} problem pages`);
}

/** The SSR pipeline both modes render through. */
async function createRenderServer() {
  const server = await createServer({
    // The config file's `server.watch` would override the inline disable below
    // (mergeConfig keeps the file's object), and the watcher it starts exhausts
    // the inotify budget once the batch children run in parallel. Skip the file
    // and bring the one plugin the render needs inline.
    configFile: false,
    root,
    logLevel: 'error',
    plugins: [react()],
    // The SSR pipeline never serves HMR.
    server: { middlewareMode: true, watch: null },
    // The dep scanner picks up every HTML entry (including the public wasm
    // fixtures) and races the shutdown; the SSR pipeline does not need it.
    optimizeDeps: { noDiscovery: true },
    // Hydration needs the prerender to render the tree the browser's client
    // branch produces (Matches adds a Suspense boundary only when the router
    // does not look server-side). The isServer constant is neutralized via the
    // alias below; vite must transform the router packages itself —
    // externalized modules resolve through Node and bypass the alias.
    ssr: {
      noExternal: ['@tanstack/router-core', '@tanstack/react-router', '@tanstack/react-store'],
    },
    resolve: {
      alias: [
        {
          // The package has no exports map: Node resolves `@mui/icons-material/X`
          // to the root CJS file, whose default-export interop hands SSR a
          // namespace object instead of the component. Point at the ESM tree.
          find: /^@mui\/icons-material\/(.+)$/,
          replacement: resolve(root, 'node_modules/@mui/icons-material/esm/$1'),
        },
        {
          find: /^@tanstack\/router-core\/isServer$/,
          replacement: resolve(root, 'scripts/is-server-stub.mjs'),
        },
      ],
    },
  });
  // The router's client branch reads `window?.origin`; an empty stand-in keeps
  // the constructor off the server path without pulling in a DOM.
  globalThis.window ??= {};
  return server;
}

async function renderFixedPages() {
  const consoleErrors = [];
  const realConsoleError = console.error;
  console.error = (...args) => {
    consoleErrors.push(args.map(String).join(' '));
  };
  const server = await createRenderServer();
  try {
    const mod = await server.ssrLoadModule('/src/prerender.tsx');
    for (const { path, marker } of FIXED_PAGES) {
      const page = await mod.prerender(path);
      // A React warning during the render means the markup diverges from what
      // the client renders; shipping it would break hydration.
      const reactWarnings = consoleErrors.filter((message) => message.includes('React.'));
      if (reactWarnings.length > 0) fail(`${path} render produced React warnings:\n${reactWarnings.join('\n')}`);
      // The marker proves the page rendered its own content: a redirect or an
      // empty fallback would ship markup for the wrong route.
      if (!page.html.includes(marker)) {
        fail(
          `prerendered ${path} is missing its marker "${marker}". ` +
            `(${page.html.length} chars) captured console.error: ${consoleErrors.join(' | ').slice(0, 500)}\n` +
            `markup head: ${page.html.slice(0, 300)}`,
        );
      }
      const doc = assemble({ marker: path, ...page, inlineCss: true });
      const dir = resolve(distDir, ...path.split('/').filter(Boolean));
      mkdirSync(dir, { recursive: true });
      writeFileSync(resolve(dir, 'index.html'), doc);
      console.log(
        `[prerender] wrote dist${path}/index.html ` +
          `(${(page.html.length / 1024).toFixed(1)} KiB markup, ` +
          `${(page.styleTags.length / 1024).toFixed(1)} KiB critical CSS)`,
      );
    }
  } finally {
    console.error = realConsoleError;
    await server.close();
  }
}

async function renderBatch(from, to) {
  const slice = slugs.slice(from, to);
  const consoleErrors = [];
  const realConsoleError = console.error;
  console.error = (...args) => {
    // Warnings are per-render noise across thousands of pages; keep the head.
    if (consoleErrors.length < 200) consoleErrors.push(args.map(String).join(' '));
  };
  const server = await createRenderServer();
  try {
    const mod = await server.ssrLoadModule('/src/prerender.tsx');
    const started = Date.now();
    for (const [index, slug] of slice.entries()) {
      const path = `/problems/${slug}/description`;
      const page = await mod.prerender(path);
      // A page that only rendered the workspace placeholder means its loader
      // data never arrived; shipping it would hide the statement the static
      // page exists to carry.
      if (page.html.length < 5 * 1024) {
        fail(`problem page ${slug} rendered only a placeholder (${page.html.length} chars).`);
      }
      if (slug === 'add-two-numbers' && !page.html.includes('Add Two Numbers')) {
        fail(`problem page ${slug} is missing its statement title.`);
      }
      const doc = assemble({ marker: path, ...page, inlineCss: false });
      mkdirSync(resolve(distDir, 'problems', slug, 'description'), { recursive: true });
      writeFileSync(resolve(distDir, 'problems', slug, 'description', 'index.html'), doc);
      if ((index + 1) % 100 === 0) {
        console.log(`[prerender] batch ${from}+${index + 1}/${slice.length} (${Date.now() - started}ms)`);
      }
    }
    const reactWarnings = consoleErrors.filter((message) => message.includes('React.'));
    if (reactWarnings.length > 0) {
      fail(`problem pages ${from}-${to - 1} produced React warnings:\n${reactWarnings.join('\n')}`);
    }
  } finally {
    console.error = realConsoleError;
    await server.close();
  }
}