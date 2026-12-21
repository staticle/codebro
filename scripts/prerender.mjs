#!/usr/bin/env node
// Rewrites the built site into the prerendered problemset home:
//
//   - the problemset markup (rows included) ships in the document, so the page
//     paints before any JavaScript runs;
//   - emotion's critical styles and the app CSS are inlined, removing the two
//     render-blocking requests;
//   - routing stays with the app router: after its initial load it hydrates
//     this markup when it sits on `/problemset/` and renders fresh otherwise
//     (see src/main.tsx);
//   - the same document is written to dist/problemset/index.html.
//
// The document is assembled from the source index.html template plus the built
// entry/CSS asset names, so running the script repeatedly is safe. Run after
// `vite build` (the `build` script chains it).
import { createServer } from 'vite';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'dist');

function fail(message) {
  console.error(`[prerender] ${message}`);
  process.exit(1);
}

const server = await createServer({
  root,
  logLevel: 'error',
  server: { middlewareMode: true },
  // The dep scanner picks up every HTML entry (including the public wasm
  // fixtures) and races the shutdown; the SSR pipeline does not need it.
  optimizeDeps: { noDiscovery: true },
  // Hydration needs the prerender to render the tree the browser's client
  // branch produces (Matches adds a Suspense boundary only when the router
  // does not look server-side). The isServer constant is neutralized via the
  // alias below; vite must transform the router packages itself — externalized
  // modules resolve through Node and bypass the alias.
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

const consoleErrors = [];
const realConsoleError = console.error;
console.error = (...args) => {
  consoleErrors.push(args.map(String).join(' '));
};

let result;
try {
  const mod = await server.ssrLoadModule('/src/prerender.tsx');
  result = await mod.prerender('/problemset/');
} finally {
  console.error = realConsoleError;
  await server.close();
}

// A React warning during the render means the markup diverges from what the
// client renders; shipping it would break hydration. Fail the build instead.
const reactWarnings = consoleErrors.filter((message) => message.includes('React.'));
if (reactWarnings.length > 0) {
  fail(`render produced React warnings:\n${reactWarnings.join('\n')}`);
}
if (!result.html.includes('codebro') || !result.html.includes('/problems/')) {
  fail(
    `prerendered markup is missing the problemset content. ` +
      `(${result.html.length} chars) captured console.error: ${consoleErrors.join(' | ').slice(0, 500)}\n` +
      `markup head: ${result.html.slice(0, 300)}`,
  );
}

// The built entry script and the app CSS, taken from the build output.
const built = readFileSync(resolve(distDir, 'index.html'), 'utf8');
const entryTag = built.match(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/);
if (!entryTag) fail('dist/index.html has no module entry script.');
const assetsDir = resolve(distDir, 'assets');
const cssFile = readdirSync(assetsDir).find((name) => /^index-.*\.css$/.test(name));
if (!cssFile) fail('dist/assets has no index-*.css bundle.');
const appCss = readFileSync(resolve(assetsDir, cssFile), 'utf8');

// Assemble from the source template: head metadata and the built entry stay,
// the stylesheet link becomes inline CSS, and #root carries the markup.
let doc = readFileSync(resolve(root, 'index.html'), 'utf8');
doc = doc.replace('<script type="module" src="/src/main.tsx"></script>', entryTag[0]);
doc = doc.replace('</head>', `    <style>\n${appCss}\n</style>\n    ${result.styleTags}\n  </head>`);

const rootDiv = doc.match(/<div id="root"><\/div>/);
if (!rootDiv) fail('the source index.html has no empty #root div.');
doc = doc.replace(rootDiv[0], `<div id="root">${result.html}</div>`);

writeFileSync(resolve(distDir, 'index.html'), doc);
mkdirSync(resolve(distDir, 'problemset'), { recursive: true });
writeFileSync(resolve(distDir, 'problemset', 'index.html'), doc);
console.log(
  `[prerender] wrote dist/index.html and dist/problemset/index.html ` +
    `(${(result.html.length / 1024).toFixed(1)} KiB markup, ` +
    `${(result.styleTags.length / 1024).toFixed(1)} KiB critical CSS)`,
);