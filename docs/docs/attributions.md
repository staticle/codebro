---
title: Attributions
sidebar_position: 90
---

# Attributions

codebro stands on the shoulders of these projects and tools:

| Resource | Use |
| --- | --- |
| [doocs/leetcode](https://github.com/doocs/leetcode) | Problem data |
| [USF/UBC Data Structures Visualization](http://www.cs.usfca.edu/~galles/visualization) (David Galles, Yves Lucet) | DSA visualisation reference, FreeBSD license — consulted for [parity](https://github.com/staticle/codebro/blob/main/docs/dsa-parity.md); no code embedded |
| [LiveCodes](https://github.com/LiveCodes) | Reference for how runtimes are hosted; never embedded as a dependency |
| [Debug Adapter Protocol](https://microsoft.github.io/debug-adapter-protocol/) | Debugger protocol |
| [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) | Editor intelligence protocol |

## Tools

The three models below were run through OpenCode and Claude Code; no Claude
model was used.

- Qwen 4 35B A3B
- DeepSeek V4.1 Flash 1214
- SubQ Savant 1.4
- [OpenCode](https://opencode.ai)
- Claude Code

## Runtimes

Language runtimes, language servers and debug backends are third-party wasm
builds (clang-wasm, Pyodide, TeaVM, php-wasm, ruby.wasm, Miri, Yaegi, Sorbet,
AtomVM, Racket CS, dart-wasm, .NET wasm, the Kotlin/JS and Swift wasm
toolchains, and more). Each is fetched or built into `public/wasm` and
committed; see [wasm runtimes](deployment/wasm-runtimes.md).