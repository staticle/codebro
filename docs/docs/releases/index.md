---
title: Releases
sidebar_position: 10
---

# Releases

codebro ships as a static site; there is no package to install. A "release" is
a tagged commit whose build is deployed (Netlify for the app, GitHub Pages for
the docs).

## Release history

### Unreleased

- Docusaurus documentation site deployed to GitHub Pages.
- Hand-written solution coverage for the shipped problem set across
  Scala, Dart, Racket, Elixir and Erlang, verified in CI.

### 0.1.0 — first public build

- In-browser coding-practice IDE: problem panel, CodeMirror 6 editor,
  resizable panes.
- 19 languages executing on wasm runtimes in Web Workers.
- DAP debuggers and LSP language servers, all in-browser.
- Problem pipeline: JSON sources compiled into an eager index plus lazy
  per-problem chunks.
- Knowledge base: lessons, courses and DSA visualisations.

## Cutting a release

See [How to release](how-to-release.md). Releases are tagged `vX.Y.Z`; the
deploy workflows run on `main`, so a release is a tag plus a deploy trigger
rather than a separate artifact build.