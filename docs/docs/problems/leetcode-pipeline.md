---
title: LeetCode pipeline
sidebar_position: 40
---

# LeetCode problem pipeline

The playground's problem set comes from [doocs/leetcode](https://github.com/doocs/leetcode).
`scripts/leetcode.mjs` runs a four-stage pipeline that reads every problem set in the
repository, adapts its reference solutions to the playground's drivers, generates and
verifies test cases, and writes problem JSON in the format
[problem format](index.md) documents.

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

`leetcode-finalize.sh` writes the app set (20 cases per problem, cases above
8 KB of expected output dropped), the full-case dataset under the gitignored
`datasets/leetcode/`, and the compiled app data in `src/data/problems/`.

Each stage reads the previous stage's file from `build/leetcode/` (gitignored). `--ids`,
`--slugs`, `--source` and `--merge` narrow a stage and merge its output into the existing
file, so a large set can be verified in batches. `targets --languages <ids...>` prints the
problems whose doocs solutions are not shipped for those languages yet, which is the list
a language-only run starts from. `npm run leetcode:verify:all` walks the
whole set in `BATCH_SIZE`-problem ID batches (default 300) and persists each batch before
the next; `BATCH_START` resumes from a batch.

`ingest --merge --slugs <slugs>` adds the verified languages to the existing problem
files instead of rewriting the set: the shipped statement, cases and other languages
stay untouched, so adding a language cannot invalidate the records of the ones already
there. The **Ship language solutions** workflow chains
`targets` → `generate` → `verify` → `ingest --merge` → the shipped-problem verifier for a
language the source set has but the playground does not carry, then commits the result.
The verifier is the final gate: it runs each merged solution against the app's own cases,
records the passing pairs and prunes the failing ones.

## Sets

doocs/leetcode ships six problem sets. All of them are extracted:

| Source | Problems | Statements | Solutions |
| --- | --- | --- | --- |
| `solution/` | 4,137 | English HTML in `result.json` | `Solution.<ext>` per problem |
| `lcof/` | 75 | English/Chinese HTML in `lcof.json` | `Solution.<ext>` |
| `lcof2/` | 119 | Chinese markdown in each problem's README | `Solution.<ext>` |
| `lcci/` | 108 | English/Chinese HTML in `lcci.json` | `Solution.<ext>` |
| `lcp/` | 83 | Chinese markdown in each problem's README | `Solution.<ext>` |
| `lcs/` | 3 | Chinese markdown in each problem's README | `Solution.<ext>` |

That is 4,525 problems, 3,971 with a runnable signature (the rest are design classes,
in-place `void` problems, premium-only snippets or types the driver cannot carry) and
3,766 with at least one solution file. The README sets' tables supply each problem's
difficulty and tags; `lcof` and `lcci` take theirs from the catalog JSON.

The non-LeetCode sets keep their own display ids (`LCP 01`, `面试题 03`, `01.01`) and use
stable numeric ids for the app: catalog ids as published, and `200000`/`300000`/`400000`
plus the problem number for `lcof2`/`lcp`/`lcs`.

## Stages

### `extract`

The LeetCode set's `solution/result.json` carries the English statement, the starter
snippet for every language, difficulty, tags and slug; the problem folder adds the
community solutions. The catalog sets describe their problems in one JSON file; the
README sets have a table row per problem and an HTML statement between
`<!-- description:start -->` and `<!-- description:end -->`. The stage writes
`raw.json` with:

- `description`: the statement as the panel's markdown subset, including images and a
  constraints section. Examples and constraints are also kept separately. English
  statements are preferred where doocs has them, with the Chinese statement as the
  fallback.
- `examples`: parsed from the statement's `<pre>`, `div.example-block`, paragraph and
  markdown blockquote forms, in both English (`Input:`) and Chinese (`输入：`).
- `signature`: `functionName`, `params` and `returns`, derived from the Python snippet
  (preferred) with Java/C++/Go/JS fallbacks. Design-class problems, in-place `void`
  problems and types the driver cannot carry are skipped with a reason.
- `solutions`: every `Solution.<ext>` the problem folder has, mapped to playground
  language ids.

### `companies`

Optional: `node scripts/leetcode.mjs companies --companies-repo DIR` reads
[liquidslr/leetcode-company-wise-problems](https://github.com/liquidslr/leetcode-company-wise-problems)
(each company's `5. All.csv`) into `build/leetcode/companies.json`, mapping each
doocs slug to the companies that ask it, most frequent first. `ingest` copies the
list onto the problem as `companies`; the app shows the top companies and filters
the problem list by them.

### `generate`

The oracle's inputs. Constraints such as `1 <= nums.length <= 10^4`,
`-10^9 <= nums[i] <= 10^9`, `nums is sorted in non-decreasing order`,
`The number of nodes in the tree is in the range [0, 100]` and their Chinese
counterparts become a `GenSpec`; random cases respect those ranges and shapes, and
statement examples are always included first. Seeded PRNG output makes every run
reproducible. Node parameters stay in LeetCode's array form; the drivers build the nodes.

### `verify`

Round 1 executes each problem's reference solution (Python for plain types, Java and
friends for node types) with every case and turns its output into the expected value.
Round 2 executes every other adapted solution on the surviving cases and compares
outputs with the reference. Cases that error or disagree are dropped; a language that
fails wholesale is excluded with its reason.

The Docker shim (`docker/run.py`, `MODE=run`) compiles and runs the same programs the
browser workers build. Verification parallelizes it in three ways:

- **Shards.** The work is split across `--shards` containers (default 4), each with its
  own fixture and result directory and a balanced share of the programs by language
  weight; `--jobs` is the total worker count, divided across the containers.
- **One program per compiled language-problem.** A compile dominates a run, so C, C++,
  Java, Go, Rust, Swift and Dart embed every case (up to 200) in one program, capped at
  500 KB of serialized case data so a problem with large inputs does not produce a
  source that takes minutes to compile. Interpreted languages keep 25-case chunks,
  where a recompile is free.
- **Repair passes.** A case that never reports a result (a hang, a crash) is retried in
  25-case chunks for up to three passes; a repair chunk that reports nothing is treated
  as a broken program, so a language that cannot run a problem costs one retry instead
  of one per case.

Timeouts scale with the case count: a compile/startup budget plus a per-case run budget
(1.2 s for Python, 150 ms for compiled languages). The output (`verified.json`) is the
source of truth for the expected values and for which language solutions are known to
work.

### `ingest`

Writes one JSON file per verified problem to `problems/leetcode/` (or `--out DIR`), with
the surviving cases, the verified solutions, the source set (`group`) and the company
tags from `companies.json` when it exists. `--cases N` caps the
cases written per problem, and `--case-bytes N` drops individual cases whose expected
output is larger than the cap (keeping the smallest case when every case is too large),
which keeps combinatorial problems from dominating the app data. `functionName` stays
LeetCode's canonical camelCase; each harness calls the language's conventional spelling
(see [driver SDK](../sdk/index.md#entry-point)).

## Adaptation

doocs solutions already use LeetCode's `Solution` shapes. The adapter:

- strips LeetCode's commented `Definition for ...` blocks, which would otherwise
  suppress the harness's own `ListNode`/`TreeNode` classes;
- renames the entry point (and recursive calls) to the language-conventional name when
  the solution spells it differently;
- skips languages whose driver cannot build the problem's node types.

## Current set

The repository ships the verified problems under `problems/leetcode/` (see the file count
for the current set). The app compiles them into `src/data/problems/`: an eager index
(id, slug, title, difficulty and driver signature) plus one JSON chunk per problem, so
the statement, cases and solutions load only when a problem is selected. The full
200-case set is written to the gitignored `datasets/leetcode/` with
`ingest --out datasets/leetcode`.

## Scale

`generate --count 200` produces ~735,000 cases for the full set, and `verified.json` /
`cases.json` are hundreds of megabytes; keep them out of git (the `build/` directory is
ignored). The app data is per-problem chunks, so shipping every problem no longer inflates
the initial bundle; `--cases` and `--case-bytes` keep the on-disk size bounded. Run
`npm run leetcode:verify:all` to (re)build the verified set; each batch persists its
results before the next starts.
