# Problems

`problems/leetcode/` holds the ingested LeetCode problem set, one JSON file per
problem in the schema [the problem format docs](../docs/docs/problems/index.md) documents. The app
opens on the first problem; a repository with no problem JSON opens on the empty
workspace instead.

Compile the JSON into the app's typed data after adding or changing a file:

```bash
npm run ingest:problems -- problems/leetcode/
```

`src/data/problems/` is the compiled output and is committed, so the app builds
without this step: `index.generated.ts` is the eager list and each `<slug>.json` is a
lazy-loaded problem chunk. `--check` fails when the output is stale.

The set comes from [doocs/leetcode](https://github.com/doocs/leetcode) through the
pipeline in [the LeetCode pipeline docs](../docs/docs/problems/leetcode-pipeline.md): extract every set
(`leetcode`, `lcof`, `lcof2`, `lcci`, `lcp`, `lcs`), map LeetCode problems to the
companies that ask them, generate cases, verify every language against a reference
solution, then write the problem JSON. The full
200-case verified set is written with `ingest --out datasets/leetcode` (ignored);
`sh scripts/leetcode-finalize.sh` writes both sets and recompiles the app data.

## Verification

[`verified.json`](verified.json) records which language solutions have passed
verification in the Docker shim. `npm run verify:problems` runs every embedded
solution against its problem's cases, skips the problem/language pairs already
recorded, retries failures, and with `--update` rewrites the record and the table
below. The GitHub Actions workflow runs it for changed problems and commits the
updated record on `main`. A language the doocs set has but this directory does not
carry yet is shipped by the **Problems pipeline** workflow (`problems.yml`, with
**Ingest** enabled), which verifies only the missing solutions, merges them into
the problem files and records them.

<!-- verified:start -->
| Language | Verified | Available | Percentage |
| --- | --- | --- | --- |
| python3 | 3366 | 3992 | 84.3% |
| python | 3366 | 3944 | 85.3% |
| java | 3356 | 3907 | 85.9% |
| cpp | 3155 | 3905 | 80.8% |
| go | 3195 | 3882 | 82.3% |
| javascript | 3277 | 3876 | 84.5% |
| csharp | 2883 | 3782 | 76.2% |
| rust | 3179 | 3782 | 84.1% |
| swift | 2954 | 3770 | 78.4% |
| c | 3031 | 3746 | 80.9% |
| kotlin | 3163 | 3742 | 84.5% |
| ruby | 3154 | 3731 | 84.5% |
| php | 3187 | 3409 | 93.5% |
| typescript | 2745 | 3384 | 81.1% |
| elixir | 1499 | 1499 | 100.0% |
| erlang | 1489 | 1489 | 100.0% |
| scala | 629 | 719 | 87.5% |
| dart | 309 | 309 | 100.0% |
| racket | 224 | 224 | 100.0% |
| **all** | **48161** | **54205** | **88.8%** |
<!-- verified:end -->
