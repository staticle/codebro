# Media

Images embedded in the problem statements and lessons, mirrored from their
original hosts by `scripts/fetch-content-images.mjs` (`npm run fetch:media`).

The app is served with `Cross-Origin-Embedder-Policy: require-corp`, so an
image from another origin is blocked unless it sends a CORP header. The JSON
sources under `problems/` and `src/data/learn/` therefore point at
`/media/<path>`, and this directory holds the files.

Paths mirror the source URL's path without the host (and without directories
named after LeetCode). Do not add files by hand: run the script, which also
rewrites the source JSON.
