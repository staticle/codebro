# Problems

`problems/leetcode/` holds the ingested LeetCode problem set, one JSON file per
problem in the schema [`docs/problems.md`](../docs/problems.md) documents. The app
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
pipeline in [`docs/leetcode.md`](../docs/leetcode.md): extract every set
(`leetcode`, `lcof`, `lcof2`, `lcci`, `lcp`, `lcs`), map LeetCode problems to the
companies that ask them, generate cases, verify every language against a reference
solution, then write the problem JSON. The full
200-case verified set is written with `ingest --out datasets/leetcode` (ignored);
`sh scripts/leetcode-finalize.sh` writes both sets and recompiles the app data.
