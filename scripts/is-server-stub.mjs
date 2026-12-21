// The prerender renders the tree the browser's client branch produces: the
// isServer module constant is neutralized so the router's own `isServer`
// option decides the branch (see scripts/prerender.mjs).
export const isServer = undefined;
export const loadServerRoute = undefined;