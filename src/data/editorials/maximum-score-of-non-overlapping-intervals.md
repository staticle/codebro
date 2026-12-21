Given up to `5 * 10^4` weighted intervals, choose at most 4 that do not share any point and maximize the total weight; among all optimal choices return the lexicographically smallest list of original indices. Two details trip people up: intervals that merely touch at an endpoint (`[1,2]` and `[2,3]`) still overlap, and weights reach `10^9`, so four of them overflow 32-bit sums. The naive trap is enumerating quadruples - `C(n,4)` is astronomically large - or doing a weighted-interval DP without tracking which indices produced the optimum, which loses the lexicographic tie-break.

## Approach

This is weighted interval scheduling with a cardinality dimension of 4, plus a witness for tie-breaking.

1. Sort the intervals by `(left, right, weight, index)` and keep each original index.
2. For each sorted position `i`, binary search `nxt[i]`: the first position whose left endpoint is strictly greater than `intervals[i].right`. Strictness encodes "sharing a boundary is overlapping".
3. DP over suffixes: `f[i][k]` is the best total weight using at most `k` intervals from sorted positions `i..n-1`, and `g[i][k]` is the lexicographically smallest index list attaining it. Base case: `f[n][k] = 0`, `g[n][k] = []`.
4. Transition at `i`, for `k = 1..4`: either skip `i` (`f[i+1][k]`, `g[i+1][k]`), or take it (`arr[i].weight + f[nxt[i]][k-1]`) with the list `g[nxt[i]][k-1]` plus `arr[i].index` inserted in sorted order. Prefer the larger weight; on a tie prefer the lexicographically smaller list.

```text
sort intervals by (l, r, w, idx)
for i in 0 .. n-1:
    nxt[i] = first position >= i+1 with left > intervals[i].right   // binary search

f[n][k] = 0, g[n][k] = [] for k = 0..4
for i = n-1 down to 0:
    for k = 1..4:
        skip = (f[i+1][k], g[i+1][k])
        take = (f[nxt[i]][k-1] + w[i], sorted(g[nxt[i]][k-1] + idx[i]))
        choose take if its weight is larger, or equal and its list is smaller
return g[0][4]
```

By induction on `i` from the end, `f[i][k]` is optimal over the suffix and `g[i][k]` is the smallest optimal witness, because every choice either skips `i` or takes it and jumps to `nxt[i]`, where no later interval can overlap. Lists are kept in ascending index order, and comparing them elementwise with "shorter prefix wins" is exactly lexicographic order on index arrays. `k` is a capacity, not a quota, so "up to 4" is covered: the empty list competes when nothing helps.

## Complexity

- **Time:** `O(n log n)` - sorting and `n` binary searches dominate; the DP is `O(n)` with lists of length at most 4.
- **Space:** `O(n)` for the DP tables and witnesses.

## Edge cases

- Fewer than 4 intervals: the answer simply contains fewer indices.
- All intervals overlapping: the best single interval wins (smallest index on a weight tie).
- Touching endpoints: excluded, since `nxt` requires `left > right`.
- Equal totals: lexicographic comparison decides, including the prefix rule (`[1,2] < [1,2,3]`).
- Duplicate intervals: the smaller original index wins the tie.
- Large weights: totals need 64-bit arithmetic.
