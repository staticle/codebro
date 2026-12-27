---
title: Input formats and per-language decoding
sidebar_position: 1
---

# Input formats and per-language decoding

This page is the SDK's contract with a test case: what a case may contain, how
the SDK parses it, and what each language's driver hands to the solution. It
mirrors LeetCode's own input-format guide, and every row is pinned by the SDK
conformance gate (see [Conformance](#conformance)).

## Scalars

| Type | Case syntax | Notes |
| --- | --- | --- |
| `int` | `-7`, `42`, `2147483647` | 32-bit range in LeetCode's own problems; the SDK carries any safe integer |
| `long` | `9007199254740991` | 64-bit; stays exact through JSON text and every driver |
| `double` | `1.5`, `0.001` | JSON number; `1` and `1.0` are the same value to the comparator |
| `bool` | `true`, `false` | Python spellings `True`/`False` also parse in raw stdin |
| `char` | `"a"`, `"\n"`, `"\\"` | One character, quoted; escape sequences like LeetCode's |
| `string` | `"hello, world"`, `""` | Double quotes; unquoted bare words fold into a trailing string |

## Arrays

- `int[]` — `[1,2,3]`; elements of one type.
- `int[][]` — `[[1,2],[3,4]]`; rows may be ragged. C additionally receives a
  `int* matrixColSize` describing each row (LeetCode's convention).
- `int[][][]` and deeper — nested bracket literals; C stops at two dimensions
  and reports deeper parameters as unsupported, every other language handles
  them.
- `string[]`, `char[]`, `bool[]`, `long[]`, `double[]` — the same literal rules
  with the scalar's own spelling per element.

## Linked lists and trees

`ListNode` and `TreeNode` parameters take LeetCode's serialized forms, not
arrays:

- `[1,2,3]` is the list `1 -> 2 -> 3`; `[]` is the empty list (head `null`).
- `[1,null,2,3]` is the tree with root `1`, missing left child, right subtree
  `2 -> (3, _)`; `null` marks a missing node, trailing `null`s are trimmed.
- The driver builds the language's own node class (or Erlang's atom-keyed map,
  Racket's struct) from that array; the solution never sees the array.

## Dynamic values

`any` and `object` accept a scalar, a nested array, a JSON object, or a mix:

```
payload = {"a": [1, true, null, "x"], "b": {"c": 2}}
```

The stdin codec parses it once; each driver then answers in its own form:

| Languages | `any` / `object` reaches the solution as |
| --- | --- |
| JavaScript, TypeScript, Python, Ruby, PHP, Dart, Elixir, Erlang, Racket, Kotlin, Swift, Scala, C# | The language's native list/map (or dynamic) value |
| Go | Native value; a `char` arrives as a `byte`, a `char[]`/`char[][]` as `[]byte` |
| Java | A `Object`; an `any` argument arrives as `null` (LeetCode's own behavior) |
| C | JSON text as `char*`; `any[]` as `char*[]` of JSON texts |
| C++ | JSON text as `std::string`; `any[]` as `vector<std::string>` |
| Rust | JSON text as `String`; `any[]` as `Vec<String>` |

## Per-language character shapes

A `char` has no universal runtime spelling, so drivers answer differently and
the gate accepts each language's own:

| Language | `char` | `char[]` |
| --- | --- | --- |
| Most (JS, TS, Python, Ruby, PHP, Swift, C#, Scala, Elixir, Erlang, Racket) | One-character string | List of one-character strings |
| Go | `byte` (code unit) | `[]byte` (base64 in JSON text) |
| Kotlin | `Char` — the gate reads its `.code`, the one spelling both the JVM and JS targets share | `List<Char>` |
| C | `char` | `char*` |

## Conformance

The gate proves the table above instead of asserting it. `e2e/fixtures/echo-solutions.ts`
generates one solution per language that returns the compact JSON of its own
parameters; `LANGUAGE_SHAPES` records the legitimate per-language spellings.
The same fixtures run twice:

```bash
npm run test:sdk-conformance        # native toolchains in the Docker shim
npx playwright test e2e/sdk-conformance.spec.ts   # the app's real browser workers
```

Every case's output is compared with the SDK's `parseCaseArgs` record through
`matchesLanguageOutput` (key order and `1` vs `1.0` are representation, not
contract). A language that decodes a shape differently than its table says —
or that cannot decode it at all — fails the gate. When you add or change a
driver, run both halves; the Docker half is the fast loop, the browser half is
the word on runtime behavior.