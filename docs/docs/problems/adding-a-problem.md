---
title: Adding a problem
sidebar_position: 20
---

# Adding a problem

A problem is one JSON file under `problems/`. This page covers the authoring
workflow and the gates a new problem must pass; the full schema is in
[Problem format](index.md).

## 1. Pick the home

Save the file as `problems/<group>/<slug>.json`, where `<group>` is the source
set (`leetcode`, `lcof`, `lcof2`, `lcci`, `lcp`, `lcs`). The file name minus
`.json` must equal the `slug` field: slugs are unique across all problems and
name the compiled chunk file.

## 2. Author the JSON

A minimal, valid problem:

```json
{
  "id": 2235,
  "slug": "add-two-integers",
  "title": "Add Two Integers",
  "difficulty": "Easy",
  "description": "Given two integers `num1` and `num2`, return the sum.",
  "functionName": "sum",
  "params": [
    { "name": "num1", "type": "int" },
    { "name": "num2", "type": "int" }
  ],
  "returns": "int",
  "constraints": ["-100 <= num1, num2 <= 100"],
  "testCases": [
    { "id": "case-1", "args": { "num1": "12", "num2": "5" }, "expected": "17" }
  ]
}
```

Required: `id` (positive integer, unique), `title`, `difficulty`
(`Easy`/`Medium`/`Hard`), `description` (markdown statement), `functionName`,
`params` (non-empty `{ name, type }[]`), and at least one test case. `returns`
is inferred when absent, and optional metadata (`examples`, `tags`,
`companies`, `hints`, `likes`, `acceptanceRate`, `url`, …) is listed in
[Problem format](index.md#fields).

### Constraints

`constraints` is an array of strings, one entry per bound line, in LeetCode
spelling:

```json
"constraints": [
  "2 <= nums.length <= 10^4",
  "-10^4 <= nums[i] <= 10^4",
  "Each test case contains at most two valid answers."
]
```

It is preserved verbatim and shown with the statement. Pin the input domain,
then cover the boundaries it allows with test cases: empty arrays, single
elements, minimum/maximum values and negative numbers.

### Test cases

Each case carries `args` or `stdin` (stdin wins) plus `expected`. See
[Test cases](index.md#test-cases) for rules and examples. Two schema-specific
notes:

- For C matrix problems use row-pointer arrays plus `int* matrixColSize` and a
  return-size out-param — the SDK generates that shape from the type schema.
- When a result exceeds 32 bits, declare `long`/`Long` in the schema (the
  Python reference is bignum, so the schema must match its width).

### Solutions

`languages` maps any of the 19 language ids to optional `solution`, `starter`,
`markdown`, `driver` and `testCases` overrides:

```json
"languages": {
  "python": { "solution": "class Solution:\n    def sum(self, num1: int, num2: int) -> int:\n        return num1 + num2" },
  "go": { "solution": "func sum(num1 int, num2 int) int { return num1 + num2 }" }
}
```

A solution must define the problem's entry point using that language's naming
convention (`entryName` in `src/engine/driver/signatures.ts`; see the
[convention table](../sdk/index.md#entry-point)). A solution carries the entry
point alone: no `-module`/`-export` attributes, no `defmodule` wrapper and no
`#lang` line. The Erlang, Elixir and Racket harnesses compile the source into
a module of their own, synthesizing the wrapper from the driver spec, so a
stored wrapper would only duplicate what the harness already provides.
`npm run validate:solutions` rejects solutions that carry one.

Node-typed problems (`TreeNode`/`ListNode` params or returns) have harness
rules: the Racket prelude already declares the structs (never write `#lang`,
`provide` or `struct` in a solution), and a Scala solution declaring its own
node class must name the field `_val`. `npm run validate:solutions` checks
these statically.

## 3. Ingest and verify

```bash
npm run ingest:problems -- problems/   # compile problems/ into src/data/problems/
npm run validate:solutions             # static gate: entry names, racket syntax, balance
npm run test:templates                 # Docker shim: compile every generated template
```

Solutions live in `languages.<id>.solution` and are verified in CI, not locally:

- `npm run verify:problems` records verified solutions
  (`scripts/verify-problems.mjs --update --prune-failed`).
- The `problems.yml` GitHub Actions workflow discovers unverified problems,
  compiles and runs them in Docker across sharded runners, then records results
  in `verified.json`. The `solutions-integrity` e2e spec drives stored solutions
  through the real browser workers.

A problem is done when ingest is clean and its solutions verify.

## Checklist

- [ ] `problems/<group>/<slug>.json` exists and `slug` is unique
- [ ] required fields present; `difficulty` is Easy/Medium/Hard
- [ ] `constraints` pins the input domain
- [ ] test cases cover the boundary values the constraints allow
- [ ] every solution defines its language's entry-point name
- [ ] `npm run ingest:problems` succeeds
- [ ] `npm run validate:solutions` and `npm run test:templates` pass
