---
title: LeetCode pipeline
sidebar_position: 30
---

# LeetCode pipeline

The problem set comes from [doocs/leetcode](https://github.com/doocs/leetcode).
`scripts/leetcode.mjs` extracts all six source sets, adapts their reference
solutions to the playground's drivers, generates and verifies test cases, and
writes problem JSON in the [format](index.md) above.

```bash
# 1. read the clone into build/leetcode/raw.json
node scripts/leetcode.mjs extract --repo /tmp/leetcode

# 2. generate up to 200 candidate cases per problem
node scripts/leetcode.mjs generate --count 200

# 3. run every adapted solution through the Docker shim and keep agreeing cases
node scripts/leetcode.mjs verify --jobs 8 --shards 4

# 4. write problems/leetcode/<slug>.json and compile the app data
sh scripts/leetcode-finalize.sh
```

Each stage reads the previous stage's file from gitignored `build/leetcode/`.
`--ids`, `--slugs`, `--source` and `--merge` narrow a stage and merge its output
into the existing file so a large set can be verified in batches. `targets
--languages <ids...>` lists problems whose doocs solutions are not shipped for
those languages yet. `npm run leetcode:verify:all` walks the whole set in
`BATCH_SIZE`-problem ID batches (default 300), persisting each batch before the
next; `BATCH_START` resumes from a batch.

`ingest --merge --slugs <slugs>` adds verified languages to existing problem
files without rewriting the shipped statement, cases or other languages;
`verify --merge --reuse-cases --skip-shipped` discards already-shipped solutions
and recorded cases instead of recomputing them. The **Problems pipeline** workflow
(`problems.yml`, dispatch with **Ingest** enabled) shards `targets` → `generate`
→ `verify` → `ingest --merge` → the shipped-problem verifier across runners,
caches generated cases and reference records, then commits the result.

## Source sets

All six doocs/leetcode sets are extracted (4,525 problems; 3,971 with a runnable
signature and 3,766 with at least one solution file):

| Source | Problems | Statements | Solutions |
| --- | --- | --- | --- |
| `solution/` | 4,137 | English HTML in `result.json` | `Solution.<ext>` per problem |
| `lcof/` | 75 | English/Chinese HTML in `lcof.json` | `Solution.<ext>` |
| `lcof2/` | 119 | Chinese markdown in each problem's README | `Solution.<ext>` |
| `lcci/` | 108 | English/Chinese HTML in `lcci.json` | `Solution.<ext>` |
| `lcp/` | 83 | Chinese markdown in each problem's README | `Solution.<ext>` |
| `lcs/` | 3 | Chinese markdown in each problem's README | `Solution.<ext>` |

The remaining problems are design classes, in-place `void` problems,
premium-only snippets or types the driver cannot carry. README sets supply
difficulty and tags from their tables; `lcof` and `lcci` take theirs from the
catalog JSON. Non-LeetCode sets keep display ids (`LCP 01`, `面试题 03`,
`01.01`) with stable numeric app ids: catalog ids, and
`200000`/`300000`/`400000` plus the problem number for `lcof2`/`lcp`/`lcs`.

## Stages

### `extract`

The main set's `solution/result.json` carries the English statement, starter
snippets, difficulty, tags and slug; the problem folder adds community
solutions. Catalog sets describe their problems in one JSON file; README sets
have a table row per problem and an HTML statement between
`<!-- description:start -->` and `<!-- description:end -->`. The stage writes
`raw.json` with:

- `description`: the statement as the panel's markdown subset, including images
  and a constraints section; examples and constraints are also kept separately.
  English statements are preferred, with Chinese as fallback.
- `examples`: parsed from `<pre>`, `div.example-block`, paragraph and markdown
  blockquote forms, in English (`Input:`) and Chinese (`输入：`).
- `signature`: `functionName`, `params` and `returns`, derived from the Python
  snippet (preferred) with Java/C++/Go/JS fallbacks.
- `solutions`: every `Solution.<ext>`, mapped to playground language ids.

### `companies` (optional)

`node scripts/leetcode.mjs companies --companies-repo DIR` reads
[liquidslr/leetcode-company-wise-problems](https://github.com/liquidslr/leetcode-company-wise-problems)
(`5. All.csv` per company) into `build/leetcode/companies.json`, mapping each
doocs slug to the companies that ask it, most frequent first. `ingest` copies
the list onto the problem for the app's filters.

### `generate`

Constraints such as `1 <= nums.length <= 10^4`,
`-10^9 <= nums[i] <= 10^9`, `nums is sorted in non-decreasing order`,
`The number of nodes in the tree is in the range [0, 100]` and their Chinese
counterparts become a `GenSpec`; random cases respect those ranges and shapes,
and statement examples are always included first. Seeded PRNG output makes runs
reproducible. Node parameters stay in LeetCode's array form; drivers build the
nodes.

### `verify`

Round 1 executes the reference solution (Python for plain types, Java and
friends for node types) on every case and turns its output into the expected
value. Round 2 runs every other adapted solution on the surviving cases and
compares outputs; erroring or disagreeing cases are dropped, and a language
that fails wholesale is excluded with its reason.

The Docker shim (`docker/run.py`, `MODE=run`) compiles and runs the same
programs the browser workers build. Verification parallelizes with:

- **Shards**: work is split across `--shards` containers (default 4) balanced by
  language weight; `--jobs` is the total worker count divided across them.
- **Batched programs**: compiled languages (C, C++, Java, Go, Rust, Swift,
  Dart) embed up to 200 cases in one program, capped at 500 KB of serialized
  case data; interpreted languages keep 25-case chunks.
- **Repair passes**: a case that hangs or crashes is retried in 25-case chunks
  up to three times, so a broken language costs one retry instead of one per
  case.

Timeouts scale with case count: a compile/startup budget plus a per-case run
budget (1.2 s for Python, 150 ms for compiled languages). `verified.json` is
the source of truth for expected values and known-working language solutions.

### `ingest`

Writes one JSON file per verified problem with the surviving cases, verified
solutions, `group` and company tags. `--cases N` caps cases per problem and
`--case-bytes N` drops individual cases whose expected output exceeds the cap
(keeping the smallest when all are too large). `functionName` stays LeetCode's
canonical camelCase; each harness calls the language's conventional spelling
(see [Driver SDK](../sdk/index.md#entry-point)).

`leetcode-finalize.sh` writes the app set (20 cases per problem), the full-case
dataset under gitignored `datasets/leetcode/`, and the compiled app data.
`generate --count 200` produces ~735,000 cases for the full set, and
`verified.json` / `cases.json` are hundreds of megabytes; keep them out of git.

## Adaptation

doocs solutions already use LeetCode's `Solution` shapes. The adapter:

- strips commented `Definition for ...` blocks, which would otherwise suppress
  the harness's own `ListNode`/`TreeNode` classes;
- renames the entry point (and recursive calls) to the language-conventional
  name when the solution spells it differently;
- skips languages whose driver cannot build the problem's node types.
