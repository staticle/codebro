/**
 * Production-only service worker registration.
 *
 * The dev server keeps HMR's clean slate: a worker caching hashed bundles
 * during development would only serve stale code, so registration is gated on
 * `PROD`. Failures are swallowed — the app is fully functional without a
 * worker, and the next load retries.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // A failed registration must never break the app; the next load retries.
    });
  });
}