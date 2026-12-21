Return every distinct non-decreasing subsequence of `nums` with at least two elements, in any order. `n <= 15`, so the exponential number of subsequences is acceptable, but equal values make the naive take/skip recursion emit the same value sequence many times: `[4,6,7,7]` would produce `[4,6,7]` twice. Deduplicating the final answer with a set works but wastes memory and needs a hashable encoding.

## Approach

DFS with canonical duplicate skipping.

- `dfs(u, last, path)` considers index `u`, where `last` is the last value placed in `path`.
- If `u == n`, record a copy of `path` when it has at least two elements.
- Take: if `nums[u] >= last`, append it and recurse with `last = nums[u]`, then pop.
- Skip: recurse without it only when `nums[u] != last`.
- Start with `dfs(0, -1000, [])`; `-1000` is below every allowed value.

The `nums[u] != last` condition on the skip branch is what removes duplicates. Within a run of equal values, picking `c` copies is realized canonically by skipping the first copies and taking the last `c`: after a copy is taken, every later equal copy is forced, so the chosen copies always form a suffix of the run. Each count has exactly one such path.

```text
ans = []
dfs(u, last, path):
    if u == n:
        if len(path) >= 2: ans.append(copy(path))
        return
    if nums[u] >= last:
        path.push(nums[u])
        dfs(u+1, nums[u], path)
        path.pop()
    if nums[u] != last:
        dfs(u+1, last, path)

dfs(0, -1000, [])
return ans
```

Soundness: every recorded path is a subsequence, since indices increase, and it is non-decreasing, since a value is appended only when it is at least `last`. Completeness: for any valid value sequence `T`, follow its counts per run of equal values. Before the first chosen copy of a run, `last` differs, so skips are allowed; once a copy is taken, every later equal copy is also taken, which is exactly choosing the last `c` copies. That canonical path exists and records `T`. Uniqueness: a path's recorded sequence determines its counts, and within a run only the suffix path with those counts survives, so no sequence is recorded twice.

## Complexity

- **Time:** `O(n 2^n)` - the recursion tree has at most `2^n` nodes (each state branches at most twice), and copying each answer costs `O(n)`.
- **Space:** `O(n)` - the path and recursion stack, excluding the output.

## Edge cases

- `n = 1`: the answer is empty, since no subsequence has two elements.
- All equal, such as `[4,4,4]`: `[4,4]` and `[4,4,4]`.
- Strictly decreasing: the answer is empty.
- Negative values: `last` starts at `-1000`, below the minimum `-100`.
- Duplicates separated by larger values still produce each sequence once.
- `n = 15` is the worst case for the recursion size.
