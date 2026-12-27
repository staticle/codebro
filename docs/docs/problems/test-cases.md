---
title: Test cases
sidebar_position: 20
---

# Test cases

A problem needs at least one test case. Each case carries either structured
`args` or a raw `stdin` string, plus the `expected` result.

## args vs stdin

```json
{
  "testCases": [
    {"id": "case-1", "args": {"nums": [2, 7, 11, 15], "target": 9}, "expected": [0, 1]},
    {"id": "case-2", "stdin": "nums = [3,2,4], target = 6", "expected": [1, 2]}
  ]
}
```

- `args` is a map of parameter name → JSON value. Values may also be raw text;
  numbers and arrays are stringified the way the editor displays them.
- `stdin` is a whitespace- or comma-separated sequence of values, one per
  parameter. **Raw stdin overrides per-parameter fields**; argument parsing
  happens on the host so every language shares it.
- The stdin codec accepts labelled values (`nums = [2,7], target = 9`),
  multi-line bracketed literals, Python spellings (`True`/`None`, tuples,
  trailing commas), JSON objects, `#`/`//` comments, and folds extra bare words
  into a trailing string.
- Case ids default to `case-1`, `case-2`, …

## expected

`expected` is stored as text and compared against the driver's serialized
result after value coercion. The [driver SDK](../sdk/index.md) owns coercion in
both directions, including `ListNode`/`TreeNode` conversion.

## Per-language test cases

`languages.<id>.testCases` is validated like the top-level field and preserved
under `languages.<id>.extra.testCases`. The playground still executes the
problem's shared `testCases`; per-language cases document language-specific
expectations (for example a `double` return that needs a tolerance).

## Verifying solutions

Solutions live in `languages.<id>.solution` and are verified in CI, not locally:

- `npm run verify:problems` records verified solutions
  (`scripts/verify-problems.mjs --update --prune-failed`).
- The `verify-problems` and `ship-languages` GitHub Actions workflows discover
  unverified problems, compile and run them in Docker, then record results in
  `verified.json`.
- `npm run test:templates` is the fast local pre-check: it generates the same
  programs the workers compile and compiles them with native toolchains.

## Authoring tips

- Cover the boundaries the constraints allow: empty arrays, single elements,
 minimum/maximum values, negative numbers.
- For C matrix problems use row-pointer arrays plus `int* matrixColSize` and a
  return-size out-param — the SDK generates that shape from the type schema.
- When a result exceeds 32 bits, declare `long`/`Long` in the schema (the
  Python reference is bignum, so the schema must match its width).