import { useEffect, useLayoutEffect } from 'react';

/**
 * useLayoutEffect in the browser, useEffect where there is no DOM (the
 * prerender, see scripts/prerender.mjs): the server render would otherwise
 * warn, while the browser needs the effect to run before the paint.
 */
export const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;
