/**
 * Markdown rendering for LSP popovers.
 *
 * The renderer, its Monaco hover chrome and the Dark+ fence palette now live
 * together in `lsp-popover.ts`, so hover, completion info and diagnostics all
 * share one component. This module keeps the historical import path used by
 * the LSP integration.
 */
export { renderLspMarkup as renderMarkup } from './lsp-popover';
