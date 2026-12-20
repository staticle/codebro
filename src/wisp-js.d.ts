/**
 * Minimal typings for the Wisp dev-server proxy.
 *
 * `@mercuryworkshop/wisp-js` ships plain ESM without declaration files; the
 * dev server only needs the HTTP upgrade entry point.
 */
declare module '@mercuryworkshop/wisp-js' {
  import type { IncomingMessage } from 'node:http';
  import type { Duplex } from 'node:stream';

  export namespace server {
    /** Handle a Wisp WebSocket upgrade from Vite's HTTP server. */
    function routeRequest(
      request: IncomingMessage,
      socket: Duplex,
      head: Buffer,
      connOptions?: Record<string, unknown>,
    ): void;
  }
}
