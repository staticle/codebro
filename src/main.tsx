import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { RouterProvider } from '@tanstack/react-router';
import React, { useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { registerServiceWorker } from './pwa';
import { router } from './router';
import { useThemeStore } from './state/theme-store';
import { makeTheme } from './theme';

// Resolve the persisted mode before the first paint so surfaces never flash
// the wrong palette.
document.documentElement.dataset.theme = useThemeStore.getState().mode;

function ThemedApp() {
  const mode = useThemeStore((state) => state.mode);
  const theme = useMemo(() => makeTheme(mode), [mode]);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

const container = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <ThemedApp />
  </React.StrictMode>
);

// Documents prerendered at build time (scripts/prerender.mjs) carry the route
// they were rendered for in `data-prerender`; the static host serves them as
// plain files, no SSR at runtime. Hydrate exactly that document on exactly
// that route — trailing slashes are the host's business, so compare without
// them — and render fresh in every other case, including the clean SPA shell
// (`dist/index.html`, no `data-prerender`) that hosts use for deep links. The
// router must finish loading (loaders and lazy page chunks included) before
// the first render either way. The persisted slice is applied after mount by
// usePersistedState (src/App.tsx).
function sameRoute(a: string, b: string): boolean {
  const strip = (value: string): string => (value.length > 1 && value.endsWith('/') ? value.slice(0, -1) : value);
  return strip(a) === strip(b);
}

router.load().then(() => {
  const prerendered = container.dataset.prerender;
  // Prerendered documents are rendered with the light palette — the build has
  // no user state — so hydrating one under a persisted dark mode would
  // mismatch every styled component. Those visitors get a fresh render; the
  // static paint is a light-mode benefit until the build prerenders both
  // palettes.
  const modeMatches = useThemeStore.getState().mode === 'light';
  if (prerendered && modeMatches && sameRoute(prerendered, router.state.location.pathname)) {
    ReactDOM.hydrateRoot(container, app);
  } else {
    ReactDOM.createRoot(container).render(app);
  }
});

registerServiceWorker();
