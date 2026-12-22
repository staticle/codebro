import '@fontsource/cascadia-code/400.css';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { RouterProvider } from '@tanstack/react-router';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { PROBLEMSET_PATH } from './paths';
import { router } from './router';
import { theme } from './theme';

const container = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  </React.StrictMode>
);

// The prerendered home page ships its markup in the document (scripts/
// prerender.mjs). Let the router make the call: after its initial load the
// `/` redirect has resolved, so hydrating whenever the router sits on the
// problemset route matches the prerendered tree; every other path renders
// fresh over the markup. The router must finish loading (lazy page chunks
// included) before the first render either way. The persisted slice is
// applied after mount by usePersistedState (src/App.tsx).
router.load().then(() => {
  if (router.state.location.pathname === PROBLEMSET_PATH) {
    ReactDOM.hydrateRoot(container, app);
  } else {
    ReactDOM.createRoot(container).render(app);
  }
});
