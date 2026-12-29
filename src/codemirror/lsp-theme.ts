/**
 * Monaco-style chrome for CodeMirror hover tooltips, completion info and the
 * LSP popover markdown body. Kept separate from the markup renderer so the
 * editor core can install the tooltip theme without pulling the renderer.
 */
import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { MONO_FONT, tokenPalette } from './tokens';

/** Monaco's light hover widget: near-white background, grey border, rounded corners. */
const chrome = {
  backgroundColor: 'var(--cb-pop-bg)',
  border: '1px solid var(--cb-pop-border)',
  borderRadius: '4px',
  boxShadow: 'var(--cb-pop-shadow)',
  color: 'var(--cb-pop-text)',
  padding: '4px 8px',
  maxWidth: '640px',
  maxHeight: '360px',
  overflow: 'auto',
  fontSize: '12px',
  lineHeight: '1.5',
  boxSizing: 'border-box',
};

const lspPopoverTheme = EditorView.baseTheme({
  '.cm-tooltip': { fontFamily: MONO_FONT },
  /* The chrome belongs to CodeMirror's hover tooltip wrapper: the lint
     tooltip and this popover are sections of the same wrapper, so painting
     only the inner element would leave the two halves different colors.
     Completion info is a separate tooltip and gets the chrome directly. The
     doubled `.cm-tooltip` outranks @codemirror/autocomplete's own
     `.cm-tooltip.cm-completionInfo` base theme. */
  '.cm-tooltip.cm-tooltip-hover': chrome,
  /* The severity stripe duplicates the editor's colored underline and squeezes
     the message; the tooltip stays a plain surface, with the error text itself
     carrying the severity color. */
  '.cm-tooltip-lint .cm-diagnostic': { borderLeft: 'none' },
  '.cm-tooltip-lint .cm-diagnostic-error .cm-diagnosticText': { color: 'var(--cb-hard)' },
  '& .cm-tooltip.cm-tooltip.cm-completionInfo': {
    ...chrome,
    maxWidth: '480px',
    maxHeight: '320px',
    whiteSpace: 'normal',
  },

  /* Markdown body. */
  '.cm-lsp-markup': {
    color: 'var(--cb-pop-text)',
    fontSize: '12px',
    lineHeight: '1.5',
    whiteSpace: 'normal',
    overflowWrap: 'anywhere',
  },
  '.cm-lsp-markup > :first-child': { marginTop: '0' },
  '.cm-lsp-markup > :last-child': { marginBottom: '0' },
  '.cm-lsp-markup p': { margin: '0 0 6px' },
  '.cm-lsp-markup h1, .cm-lsp-markup h2, .cm-lsp-markup h3, .cm-lsp-markup h4, .cm-lsp-markup h5, .cm-lsp-markup h6': {
    margin: '8px 0 4px',
    fontWeight: '600',
    lineHeight: '1.3',
    color: 'var(--cb-heading)',
  },
  '.cm-lsp-markup h1': { fontSize: '1.35em' },
  '.cm-lsp-markup h2': { fontSize: '1.25em' },
  '.cm-lsp-markup h3': { fontSize: '1.15em' },
  '.cm-lsp-markup h4, .cm-lsp-markup h5, .cm-lsp-markup h6': { fontSize: '1em' },
  '.cm-lsp-markup ul, .cm-lsp-markup ol': { margin: '0 0 6px', paddingLeft: '18px' },
  '.cm-lsp-markup li': { margin: '1px 0' },
  '.cm-lsp-markup code': {
    fontFamily: MONO_FONT,
    fontSize: '0.92em',
    backgroundColor: 'var(--cb-code-inline)',
    borderRadius: '4px',
    padding: '0 3px',
  },
  '.cm-lsp-markup pre': {
    margin: '6px 0',
    padding: '6px 8px',
    // Same color as the tooltip behind it; the border alone frames the fence.
    backgroundColor: 'transparent',
    border: '1px solid var(--cb-border)',
    borderRadius: '4px',
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
  '.cm-lsp-markup pre code': {
    backgroundColor: 'transparent',
    padding: '0',
    fontSize: '11px',
    lineHeight: '1.45',
  },
  '.cm-lsp-markup a': { color: 'var(--cb-blue)', textDecoration: 'none', cursor: 'pointer' },
  '.cm-lsp-markup a:hover': { textDecoration: 'underline' },
  '.cm-lsp-markup strong': { fontWeight: '600' },
  '.cm-lsp-markup em': { fontStyle: 'italic' },
  '.cm-lsp-markup-plain': { whiteSpace: 'pre-wrap' },
});

/** The popover component: its chrome, markdown and token theme. */
export function lspPopover(): Extension {
  return [lspPopoverTheme, tokenPalette];
}
