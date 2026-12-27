---
title: Problem format
sidebar_position: 10
---

# Problem format

Problems are authored as JSON under `problems/` and compiled by
`scripts/ingest-problems.mjs` into `src/data/problems/`: an eager index
(`index.generated.ts` with ids, titles, difficulties and driver signatures) plus
one `<slug>.json` chunk per problem. `src/data/problems.ts` exports the index as
`PROBLEM_SUMMARIES` and loads a full record on demand with `loadProblem(slug)`,
so statements, cases and solutions only download when selected.

The app ships with no built-in problems; it opens on an empty workspace until
JSON is added and ingested. To author a new file, see
[Adding a problem](adding-a-problem.md).

## Ingestion

```bash
npm run ingest:problems -- problems/two-sum.json
npm run ingest:problems -- problems/              # every *.json in a directory
npm run ingest:problems -- problems/ --check      # validate; fail if output is stale
npm run ingest:problems -- problems/ --allow-empty  # compile an empty problem set
```

Output defaults to `src/data/problems/`; pass `--out <dir>` to write elsewhere.
Ids and slugs must be unique across all ingested problems, and slugs may not
contain path separators because each names a chunk file.

## Problem JSON

A file may hold one problem, an array of problems, or `{ "problems": [...] }`.
`group` is the source set (`leetcode`, `lcof`, `lcof2`, `lcci`, `lcp`, `lcs`).

```json
{
  "id": 101,
  "slug": "two-sum",
  "title": "Two Sum",
  "group": "leetcode",
  "companies": ["Google", "Amazon"],
  "tags": ["Array", "Hash Table"],
  "difficulty": "Easy",
  "description": "Given an array of integers `nums` and an integer `target`, return *indices* of the two numbers that add up to `target`.",
  "examples": [
    { "input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "2 + 7 = 9." }
  ],
  "constraints": ["2 <= nums.length <= 10^4"],
  "functionName": "twoSum",
  "params": [
    { "name": "nums", "type": "int[]" },
    { "name": "target", "type": "int" }
  ],
  "returns": "int[]",
  "testCases": [
    { "id": "case-1", "args": { "nums": [2, 7, 11, 15], "target": 9 }, "expected": [0, 1] },
    { "id": "case-2", "stdin": "nums = [3,2,4], target = 6", "expected": [1, 2] }
  ],
  "starter": { "python": "class Solution:\n    def two_sum(self, nums, target):\n        pass" },
  "languages": {
    "python": {
      "markdown": "Python-specific statement override.",
      "solution": "class Solution:\n    def two_sum(self, nums, target):\n        seen = {}\n        for i, n in enumerate(nums):\n            if target - n in seen:\n                return [seen[target - n], i]\n            seen[n] = i",
      "driver": "def run(cases):\n    ...",
      "testCases": [{ "args": { "nums": [3, 3], "target": 6 }, "expected": [0, 1] }],
      "timeLimitMs": 2000
    }
  },
  "hints": ["Use a hash map."],
  "likes": 50000,
  "acceptanceRate": 52.3,
  "category": "Algorithms",
  "url": "https://leetcode.com/problems/two-sum/",
  "premium": false,
  "extra": { "source": "leetcode" }
}
```

### Fields

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Positive integer, unique across ingested problems. `questionId` / `questionFrontendId` accepted as fallbacks. |
| `slug` | no | Defaults to `titleSlug` or the slugified title; must be unique. |
| `title` | yes | Non-empty string. |
| `difficulty` | yes | `Easy`, `Medium` or `Hard` (case-insensitive). |
| `description` | yes | The statement markdown shown in the problem panel. |
| `examples` | no | `{ input, output, explanation? }`; defaults to `[]`. |
| `functionName` | yes* | Entry point the driver calls (*or `metaData.name`). |
| `params` | yes* | Non-empty `{ name, type }[]`; the [driver SDK](../sdk/index.md) normalizes `type` (*or `metaData.params`). |
| `returns` | no | Return type text; inferred when absent (or `metaData.return.type`). |
| `testCases` | yes | At least one case with `args` or `stdin`, plus `expected`. |
| `starter` | no | Language id to starter code; falls back to the SDK template (or `codeSnippets`). |
| `languages` | no | Per-language `markdown`, `solution`, `driver`, `testCases` and extras. |
| `extra` | no | Any other parameters, preserved verbatim. |

Unknown top-level keys are folded into `extra`; unknown keys inside a language
entry are folded into `languages.<id>.extra`. Ingestion stays lossless without
widening the typed model for every new parameter.

### LeetCode metadata

Top-level LeetCode keys are validated and preserved under `extra` (canonical
name first, accepted aliases in parentheses):

`companies` (`companyTags`), `tags` (`topics`, `topicTags`), `hints`, `likes`,
`dislikes`, `acceptanceRate` (`acRate`), `category` (`categoryTitle`), `url`
(`link`), `premium` (`isPaidOnly`), `constraints`, `followUp`,
`relatedQuestions` (`similarQuestions`), `source`, `frequency`, `metaData`
(`metadata`), `codeSnippets`, `exampleTestcases`, `sampleTestCase`, `stats`.

`metaData` (an object or a JSON object string) fills `functionName`, `params` and
`returns` when absent. `codeSnippets` (`{ langSlug, code }[]`) fills `starter`
when absent; `golang` maps to `go` and snippets for unsupported languages are
ignored. Everything else is preserved verbatim, including unknown keys.

## Test cases

Each case is `{ "id"?, "args" | "stdin", "expected" }`. Case ids default to
`case-1`, `case-2`, …

- `args` maps parameter name → value. Values may be JSON values or raw text;
  numbers and arrays are stringified the way the editor displays them.
- `stdin` is a whitespace- or comma-separated sequence of values, one per
  parameter. **Raw stdin overrides `args`**; argument parsing happens on the
  host so every language shares it.
- The [stdin codec](../sdk/index.md#raw-stdin) accepts labelled values
  (`nums = [2,7], target = 9`), multi-line bracketed literals, Python spellings
  (`True`/`None`, tuples, trailing commas), JSON objects, `#`/`//` comments,
  and folds extra bare words into a trailing string.
- `expected` is stored as text and compared against the driver's serialized
  result after [SDK value coercion](../sdk/index.md#data-flow), including
  `ListNode`/`TreeNode` conversion.

### Per-language entries

`languages` accepts the 19 ids in `src/languages.ts`. `markdown` overrides the
shared statement for that language; `solution` and `driver` are reference
assets. `languages.<id>.testCases` is validated like the top-level field and
preserved under `languages.<id>.extra.testCases` to document language-specific
expectations (for example a `double` return needing a tolerance); the playground
still executes the problem's shared `testCases`.
