---
title: Adding a problem
sidebar_position: 20
---

# Adding a problem

A problem is one JSON file under `problems/`. This page walks the whole format —
statement, constraints, test cases and per-language solutions — and the gates a
new problem must pass before it ships. The full field reference lives in
[Problem format](index.md); this is the authoring path.

## 1. Pick the home

Save the file as `problems/<group>/<slug>.json`, where `<group>` is the source
set (`leetcode`, `lcof`, `lcof2`, `lcci`, `lcp`, `lcs`). The file name minus
`.json` must equal the `slug` field: slugs are unique across all problems and
name the compiled chunk file, so they may not contain path separators.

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
`params` (non-empty `{ name, type }[]`), `returns`, and at least one test case.
`examples`, `tags`, `companies`, `hints`, `likes`, `acceptanceRate`, `url` and
the rest are optional metadata; see [Problem format](index.md#fields).

### Constraints

`constraints` is an array of strings, one entry per bound line, LeetCode
spelling:

```json
"constraints": [
  "2 <= nums.length <= 10^4",
  "-10^4 <= nums[i] <= 10^4",
  "Each test case contains at most two valid answers."
]
```

It is preserved verbatim and shown with the statement. Use it to pin the input
domain, then make the test cases cover the boundaries it allows.

### Test cases

Each case is `{ "id"?, "args" | "stdin", "expected" }`. `args` maps parameter
name → value; `stdin` is raw text and **overrides `args`**. `expected` is text,
compared after the driver SDK's value coercion. Full rules, the stdin codec and
per-language cases: [Test cases](test-cases.md).

### Languages and solutions

`languages` maps any of the 19 language ids (`src/languages.ts`) to optional
`solution`, `starter`, `markdown`, `driver` and `testCases` overrides:

```json
"languages": {
  "python": { "solution": "class Solution:\n    def sum(self, num1: int, num2: int) -> int:\n        return num1 + num2" },
  "go": { "solution": "func sum(num1 int, num2 int) int { return num1 + num2 }" }
}
```

A solution must define the problem's entry point using that language's naming
convention (`entryName` in `src/engine/driver/signatures.ts`):

| Convention | Languages | `twoSum` becomes |
| --- | --- | --- |
| snake_case | rust, ruby, python, python3, elixir, erlang | `two_sum` |
| kebab-case | racket | `two-sum` |
| PascalCase | csharp | `TwoSum` |
| verbatim | everything else (c, cpp, go, java, kotlin, dart, scala, swift, javascript, typescript, php) | `twoSum` |

Node-typed problems (`TreeNode`/`ListNode` params or returns) have harness
rules — the Racket prelude already declares the structs (never write `#lang`,
`provide` or `struct` in a solution), and a Scala solution that declares its own
node class must name the field `_val`. `npm run validate:solutions` checks all
of this statically.

## 3. Ingest and verify

```bash
npm run ingest:problems -- problems/   # compile problems/ into src/data/problems/
npm run validate:solutions             # static gate: entry names, racket syntax, balance
npm run test:templates                 # docker shim: compile every generated template
```

CI finishes the job: the `verify-problems` and `ship-languages` workflows compile
and run solutions in Docker and record results in `verified.json`, and the
`solutions-integrity` e2e spec drives stored solutions through the real browser
workers. A problem is done when ingest is clean and its solutions verify.

## Checklist

- [ ] `problems/<group>/<slug>.json` exists and `slug` is unique
- [ ] required fields present; `difficulty` is Easy/Medium/Hard
- [ ] `constraints` pins the input domain
- [ ] test cases cover the boundary values the constraints allow
- [ ] every solution defines its language's entry-point name
- [ ] `npm run ingest:problems` succeeds
- [ ] `npm run validate:solutions` and `npm run test:templates` pass