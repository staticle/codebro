/**
 * The fold gutter's markers as the app's MUI chevrons: right-pointing while
 * a section is collapsed, down-pointing while it is open. CM renders these
 * through `markerDOM`, so the icon ships as a static inline SVG. Kept in its
 * own module so both the main editor and the anchored fold gutter can use it
 * without an import cycle.
 */
const FOLD_CHEVRON_SVG = {
  open: 'M7.41 8.59 12 13.17 16.59 8.59 18 10l-6 6-6-6 1.41-1.41z',
  closed: 'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
} as const;

export function foldMarker(open: boolean): HTMLElement {
  const el = document.createElement('span');
  el.className = 'cm-fold-chevron';
  el.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="${open ? FOLD_CHEVRON_SVG.open : FOLD_CHEVRON_SVG.closed}"/></svg>`;
  return el;
}