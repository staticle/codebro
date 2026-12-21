Same task as Combination Sum, with two changes: `candidates` may contain duplicates and each index may be used at most once. The output must not contain duplicate combinations. Using each index once is a one-line change (`j + 1` instead of `j`), but duplicates in the input are the real trap: `[1, 1, 6]` can be built by choosing either `1` first, so a naive search emits the same combination twice. Sorting makes the equal values adjacent, which makes them skippable.

## Approach

Sort the candidates. DFS with index `i`, remaining sum `s` and a path:

- `s == 0`: record a copy of the path.
- `i` is past the end, or `s < candidates[i]`: prune - no remaining candidate can fill `s`.
- For `j` from `i` to the end: **if `j > i` and `candidates[j] == candidates[j-1]`, skip**. Then push, recurse with `j + 1` (each index once), and pop.

```text
sort(candidates)
ans = []
path = []
dfs(i, remain):
    if remain == 0:
        ans.append(copy(path))
        return
    if i >= len(candidates) or remain < candidates[i]:
        return
    for j from i to len(candidates) - 1:
        if j > i and candidates[j] == candidates[j-1]:
            continue
        path.push(candidates[j])
        dfs(j + 1, remain - candidates[j])
        path.pop()
dfs(0, target)
return ans
```

The skip rule is the heart of correctness. At one recursion level, the loop chooses the *first* element of the remaining suffix of the combination. If two equal values sit at `j-1` and `j`, any combination whose next element is that value can be built from the earlier index; building it from the later one produces the same multiset again. Skipping the later copies at the same level removes exactly those duplicates, while the earliest copy keeps every combination reachable.

Hence each multiset is emitted once, in sorted order, and every valid multiset is emitted because the earliest-index choice is never skipped. Uses-once is enforced by `j + 1`. Termination: `remain` decreases by at least `1` per level.

## Complexity

- **Time:** exponential in the worst case, bounded by the search tree size; sorting is `O(n log n)`.
- **Space:** `O(n)` recursion depth and path, plus the output.

## Edge cases

- Triple duplicates such as `[1,1,1]` with target `2` produce `[1,1]` once.
- `target` smaller than the smallest candidate: immediate prune, empty result.
- Exact match on a duplicate value: only one copy is emitted.
- Values larger than `target` are pruned by the sorted-order check.
