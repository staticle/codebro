Every athlete has a unique score, and the answer must replace each score with that athlete's rank in the original array order: the three best scores become the medal names, and everyone else gets their placement number as a string. The constraint that matters is uniqueness - it makes the ordering strict, so every athlete has exactly one placement and no tie-breaking rule is needed. The naive trap is to scan for the maximum once per place, which is $O(n^2)$, and to then lose track of which rank belongs to which original index. Sorting the scores directly has the same mapping problem.

## Approach

The reference solution sorts indices instead of values, so the original positions survive the sort:

- Build `idx = [0, 1, ..., n-1]`.
- Sort `idx` by `score[idx]` in descending order.
- For each place `i` starting at 0, the athlete is `idx[i]`: write `"Gold Medal"`, `"Silver Medal"` or `"Bronze Medal"` when `i < 3`, otherwise `str(i + 1)`, into `ans[idx[i]]`.
- Return `ans`.

```text
idx = [0, 1, ..., n - 1]
sort idx descending by score[idx]
ans = array of n empty strings
medals = ["Gold Medal", "Silver Medal", "Bronze Medal"]
for i from 0 to n - 1:
    athlete = idx[i]
    ans[athlete] = medals[i] if i < 3 else str(i + 1)
return ans
```

The loop invariant is that after processing place `i`, every position `0..i` of `idx` has its final rank stored at the athlete's original index, and later iterations never touch those entries. Since `idx` is sorted by score, `idx[i]` really is the `(i+1)`-th best athlete, so the rank assigned to place `i` is exactly the rank the statement defines: medals for the first three places and the decimal placement otherwise. Uniqueness guarantees the sort order is unambiguous. Writing to `ans[athlete]` rather than `ans[i]` is what keeps the output aligned with the input.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the assignment pass is linear.
- **Space:** `O(n)` - the index array and the answer array, plus whatever the sort uses internally.

## Edge cases

- `n = 1`, `2`, `3`: only medal strings appear.
- `n = 4`: the fourth athlete gets `"4"`.
- Scores in any order: the sort handles them; no assumption that the input is sorted.
- Repeated scores cannot occur per the constraints; with duplicates the placement would be ambiguous.
- `n = 10^4`: sorting is still fast, and the answer strings are short.
