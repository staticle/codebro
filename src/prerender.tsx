/**
 * Build-time prerender of the home page. `scripts/prerender.mjs` loads this
 * module through Vite's SSR pipeline and writes its output into `dist/`, so
 * the problemset paints before any JavaScript runs. The browser app hydrates
 * the same tree (see `src/main.tsx`), which keeps the layout still and the
 * largest paint early.
 *
 * The fixed section pages (the problemset, the learn hubs, the notes and
 * bookmarks pages) and the problem statement pages are prerendered: deep
 * routes (a lesson, a DSA structure, a course track) keep their client-side
 * render over the clean SPA shell (`dist/index.html`). The browser app
 * hydrates a prerendered document only when the router resolves to the route
 * it was rendered for; any route served the shell renders fresh (see
 * `src/main.tsx`).
 */
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import createEmotionServer from '@emotion/server/create-instance';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { renderToString } from 'react-dom/server';
import { createAppRouter } from './router';
import { theme } from './theme';

export interface PrerenderResult {
  /** The route's markup. */
  html: string;
  /** The critical emotion `<style>` tags for the rendered tree. */
  styleTags: string;
}

/**
 * Emotion's client cache reuses server styles by key. MUI v5 creates no cache
 * of its own, so the client renders with emotion's default key; the server
 * must match or the class names (and hydration) diverge.
 */
const EMOTION_KEY = 'css';

export async function prerender(path: string): Promise<PrerenderResult> {
  const cache = createCache({ key: EMOTION_KEY });
  const { extractCritical } = createEmotionServer(cache);
  const router = createAppRouter({
    history: createMemoryHistory({ initialEntries: [path] }),
    // Render the tree the browser's client branch produces: Matches wraps its
    // output in a Suspense boundary unless the router looks server-side, and
    // hydration fails when the client plans a boundary the markup lacks. The
    // isServer module constant is neutralized in scripts/prerender.mjs so this
    // option decides the branch.
    isServer: false,
  });
  // Finish the router's initial load (lazy page chunks included) so the
  // rendered tree matches what a hydrated client renders synchronously.
  await router.load();
  const html = renderToString(
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <RouterProvider router={router} />
      </ThemeProvider>
    </CacheProvider>,
  );
  const { css } = extractCritical(html);
  return { html, styleTags: `<style data-emotion="${EMOTION_KEY}">${css}</style>` };
}