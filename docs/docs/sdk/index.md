---
title: Driver SDK
sidebar_position: 10
---

# Driver SDK

Every language in codebro runs behind a hidden driver (a harness): generated
code that decodes a test case's arguments, calls the solution and serializes the
result. `src/engine/driver/` is the shared SDK that generates those drivers.
Extend the SDK instead of special-casing a language.

## Modules

| File | Owns |
| --- | --- |
| `types.ts` | The canonical `ValueType` schema, type-text normalization (`int[][]`, `List[int]`, `Optional[ListNode]`, ...), `ParamSpec`, `DriverSpec` and `driverSpecFor(problem)` |
| `stdin.ts` | The raw-stdin codec: multiline literals, labelled values, Python spellings, comments |
| `values.ts` | Coercion of raw values into typed arguments, plus `ListNode`/`TreeNode` conversion both ways |
| `literals.ts` | Renders a typed value as a source literal in each of the 19 languages |
| `signatures.ts` | Spells the schema in each language (`int[]` vs `List<Int>` vs `[Int]`) and builds the entry point (`entryPointFor`) |
| `templates.ts` | The per-language starter template, generated from a `DriverSpec` |
| `cases.ts` | Case-level glue: `parseCaseArgs`, `formatCaseInput` |
| `index.ts` | The SDK's public surface |

## Data flow

1. A problem declares parameters as free-form type text (`params: { name, type }[]`).
   The SDK normalizes each one into a `ValueType`.
2. A test case carries either per-parameter `args` text or a raw `stdin` string.
   `parseCaseArgs(problem, testCase)` parses `stdin` when present (stdin wins),
   otherwise each field, then coerces every value to its declared type.
3. The fast engine (`src/engine/fast/`) embeds the typed values into the target
   language with `renderLiteral`, appends the language harness and runs it in a
   browser worker.

## Type schema

`ValueType` is an open set: `void`, `any` (any JSON value), `object` (a JSON
object / map), six scalars (`int`, `long`, `double`, `bool`, `string`, `char`),
LeetCode's `ListNode`/`TreeNode`, and any of those wrapped in any number of
array dimensions (`int[][][]`, `any[]`, `object[][]`, `ListNode[]`, ...). Type
text is matched case-insensitively through aliases (`number` -> `int`, `str` ->
`string`, `dict` -> `object`, `char*` -> `string`, ...) and wrappers
(`List<...>`/`List[...]`, `Optional<...>`, `vector<...>`, `Map<...>`, `set<...>`,
`pair<...>`, ...). A union (`int | string`) and unknown types normalize to
`any`.

## Dynamic values

A parameter typed `any` or `object` may carry a scalar, an arbitrarily nested
array, a JSON object, or a mix of them in one value. The stdin codec parses it
and each language renders it in its own form — see
[Input formats and per-language decoding](./input-formats.md) for the full
table, the character shapes and the conformance gate that pins them.

| Languages | `any` / `object` representation |
| --- | --- |
| JavaScript, TypeScript, Python, Ruby, PHP, Dart, Elixir, Erlang, Racket, Go, Kotlin, Swift, Scala, Java, C# | The language's native list/map (or its dynamic type) literal |
| C | JSON text as a `char*`; `any[]` becomes a `char*[]` of JSON texts |
| C++ | JSON text as a `std::string`; `any[]` becomes `vector<std::string>` |
| Rust | JSON text as a `String`; `any[]` becomes `Vec<String>` |

The same renderer handles every shape for every language, so a driver can pass
a scalar, a matrix, a 3D array, a node list, a map, or a mixed dynamic value
without special-casing the language.

## Raw stdin

Input is a whitespace- or comma-separated sequence of values, one per parameter:

- values may be labelled: `nums = [2,7,11,15], target = 9`
- bracketed literals may span lines and nest:
  `matrix = [[1,2,3],\n          [4,5,6]]`
- Python spellings are accepted (`True`/`False`/`None`, single quotes, tuples
  at any nesting depth, trailing commas)
- objects and mixed arrays parse as JSON: `{"a": [1, "x", null]}`
- `#` and `//` start comments
- extra bare words after the last parameter are folded into a trailing string,
  so unquoted strings with spaces work

A test case's raw stdin overrides its per-parameter fields; argument parsing
happens on the host so every language shares it.

## Entry point

The method/function name and its arguments are one configurable value, not a
per-language constant. `driverSpecFor(problem)` builds a `DriverSpec`:

```ts
interface DriverSpec {
  functionName: string; // the method/function the driver calls
  params: ParamSpec[];  // each argument's name and ValueType shape
  returns: ValueType;   // the result shape
}
```

`entryPointFor(language, spec)` turns it into the language's own spelling of
the entry point (`{ name, args }`, e.g. `twoSum(int[] nums, int target)` for
Java or `twoSum(nums []int, target int)` for Go). `functionTemplate(language,
spec)` uses that to build the starter, and the editor's read-only lock uses the
same spec, so the signature a problem shows, locks and calls can never drift
apart. A custom problem or a different entry point only needs a different
`DriverSpec`.

The same spec feeds the editor's driver preview: the generated harness shows
as read-only text around the solution in every language
(`driverSectionsFor` in `src/engine/driver-source.ts`). Languages whose
generated program does not embed the user's code verbatim compose that
preview from their real harness scripts and run code-only for debugging.

The canonical name stays LeetCode's camelCase (`twoSum`);
`entryName(language, functionName)` spells it the way each language's ecosystem
does, and every harness calls that spelling:

| Convention | Languages |
| --- | --- |
| `snake_case` | Rust (RFC 430; avoids the `non_snake_case` warning), Ruby, Python, Elixir, Erlang |
| `PascalCase` | C# (framework design guidelines) |
| `kebab-case` | Racket |
| `camelCase` | JavaScript, TypeScript, Java, Kotlin, Swift, Scala, Dart, Go, C, C++, PHP |

This matches LeetCode's own per-language starter snippets (Rust and Ruby ship
`two_sum`, C# ships `TwoSum`, Python ships `twoSum`). The Python and Ruby
harnesses accept the canonical name as a fallback, so a pasted LeetCode
solution keeps working.

## Starter templates

`functionTemplate(language, spec)` builds the editor's default code from a
`DriverSpec`. Parameter names and types come from the same schema the driver
uses, so the starter already matches the signature the harness calls.

Two language conventions are encoded in the SDK:

- **C** follows LeetCode: an array parameter is followed by its
  `int <name>Size` companion, a matrix additionally by `int* <name>ColSize`,
  and an array return adds `int* returnSize`. LeetCode's convention stops at
  two dimensions; a three-dimensional parameter has no companions that
  describe its inner sizes, so the C driver reports it as unsupported (the
  stdin codec and the other languages still handle it).
- **Erlang** variables are capitalized (`nums` -> `Nums`), because Erlang
  variables must start uppercase.

## Public surface

`index.ts` exports what the engines and the UI consume: the case helpers
(`parseCaseArgs`, `formatCaseInput`, `vmArgText`), literal and template rendering
(`renderLiteral`, `functionTemplate`), the entry-point helpers (`DriverSpec`,
`entryPointFor`, `driverSpecFor`) and `ValueType`. The stdin codec, coercion and
signature tables stay internal to the SDK and are reached through those helpers.

To wire up a new language, see [Adding a language](../languages/adding-a-language.md).
