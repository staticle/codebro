A permutation `arr` of `1..n` fills a binary string one position at a time. After each step some maximal runs of ones exist; return the last step at which any run has length exactly `m`, or `-1`. With `n` up to `10^5`, rebuilding the string and scanning all runs after every step is `O(n^2)`. The reference maintains the runs incrementally with disjoint-set union, and records a run's size just before it is absorbed.

## Approach

- Keep a DSU over positions: `parent`, component `size`, and a `seen` flag for positions already filled.
- If `m == n`, return `n`: a run of `n` ones can only exist once every position is filled.
- Scan steps left to right with 0-based index `i`, and `v = arr[i] - 1`:
- If the left neighbor exists and is seen, check `size[find(v-1)] == m`; if so record `ans = i`, then union.
- If the right neighbor exists and is seen, do the same check, then union.
- Mark `v` seen.
- Return `ans`.

```text
if m == n: return n
parent = [0..n-1]; size = [1]*n; seen = [false]*n
ans = -1
for i = 0 to n-1:
    v = arr[i] - 1
    if v > 0 and seen[v-1]:
        if size[find(v-1)] == m: ans = i
        union(v, v-1)
    if v < n-1 and seen[v+1]:
        if size[find(v+1)] == m: ans = i
        union(v, v+1)
    seen[v] = true
return ans
```

The loop index `i` is 0-based, but the check happens before the merge performed at step `i+1` (1-based). A neighboring run of size `m` observed there was maximal at the end of step `i` (1-based), so recording `i` is exactly right; because `i` only increases, the final value is the latest such step. The DSU invariant is that components of seen cells are precisely the maximal runs of ones, since adding a cell can only merge runs adjacent to it. Any run of size `m` with `m < n` must eventually merge, because the final state is one run of size `n`; at that merge the pre-merge check records the last step at which it had size `m`. Conversely, every recorded `i` corresponds to a genuine size-`m` run after step `i`. Hence `ans` is the latest qualifying step, or `-1`.

## Complexity

- **Time:** `O(n α(n))` - each position is unioned at most twice, with near-constant amortized `find`.
- **Space:** `O(n)` for the parent, size and seen arrays.

## Edge cases

- `m == n`: only step `n` qualifies, handled separately.
- `m = 1`: isolated cells and the runs about to absorb them are checked before merging.
- A run created by a merge that reaches size `m`: it is checked the next time it merges.
- No run ever reaches `m`: `ans` stays `-1`.
