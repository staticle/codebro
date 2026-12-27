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
| python3 | 3350 | 3992 | 83.9% |
| python | 3350 | 3944 | 84.9% |
| java | 3339 | 3907 | 85.5% |
| cpp | 2983 | 3905 | 76.4% |
| go | 3011 | 3882 | 77.6% |
| javascript | 3266 | 3876 | 84.3% |
| csharp | 846 | 3782 | 22.4% |
| rust | 3095 | 3782 | 81.8% |
| swift | 2949 | 3770 | 78.2% |
| c | 2963 | 3746 | 79.1% |
| kotlin | 3157 | 3742 | 84.4% |
| ruby | 3069 | 3731 | 82.3% |
| php | 3163 | 3409 | 92.8% |
| typescript | 2570 | 3384 | 75.9% |
| elixir | 1499 | 1499 | 100.0% |
| erlang | 1489 | 1489 | 100.0% |
| scala | 267 | 719 | 37.1% |
| dart | 307 | 307 | 100.0% |
| racket | 224 | 224 | 100.0% |
| **all** | **44897** | **54205** | **82.8%** |
<!-- verified:end -->
