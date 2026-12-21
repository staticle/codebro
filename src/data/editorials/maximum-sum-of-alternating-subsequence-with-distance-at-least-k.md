Pick a subsequence with index gaps of at least `k` whose values strictly alternate (up-down or down-up) and maximize the sum. With $n$ up to $10^5$, an $O(n^2)$ DP over pairs is hopeless, and a greedy "take every local extremum at distance `k`" is wrong because alternating direction and the distance constraint interact. The reference solution is a DP over ending states answered with two Fenwick trees.

## The key observation

Define `f[i][0]` as the best sum of a valid subsequence ending at `i` whose last step was a descent (previous picked value `> nums[i]`), and `f[i][1]` where the last step was an ascent (previous `< nums[i]`). Then `f[i][0] = nums[i] + max(f[j][1])` over legal predecessors `j <= i - k` with `nums[j] > nums[i]`, and symmetrically for `f[i][1]`. Each transition is a maximum over a prefix of indices intersected with a value range - a two-dimensional query, which a max-Fenwick tree over value ranks answers. The distance constraint is handled by delayed insertion: when processing `i`, insert `f[i-k]` into the trees, so every query sees exactly the indices `j <= i - k`.

## Approach

- Coordinate-compress: `vals = sorted(set(nums))`, rank each value 1..m.
- `bit0` is a max-Fenwick indexed by rank; `bit1` by reversed rank `m + 1 - r`.
- Sweep `i` left to right:
  - If `i >= k`, insert `f[i-k][0]` into `bit0` at `rank(nums[i-k])` and `f[i-k][1]` into `bit1` at the reversed rank.
  - `f[i][0] = nums[i] + bit1.query(m - r)` (predecessors with larger values, stored reversed so "larger" is a prefix).
  - `f[i][1] = nums[i] + bit0.query(r - 1)` (predecessors with smaller values).
  - Fold both into `ans`.

```text
vals = sorted(set(nums)); rank[v] = 1-based index
bit0, bit1 = two max-Fenwick trees of size m
f = [[0, 0] for each i]
ans = 0
for i, x in enumerate(nums):
    if i >= k:
        r0 = rank(nums[i - k])
        bit0.update(r0, f[i - k][0])
        bit1.update(m + 1 - r0, f[i - k][1])
    r = rank[x]
    f[i][0] = x + bit1.query(m - r)
    f[i][1] = x + bit0.query(r - 1)
    ans = max(ans, f[i][0], f[i][1])
return ans
```

The invariant is that before computing `f[i]`, both trees contain exactly `{f[j][s] : j <= i - k}`, so a query returns the best ending-state sum among legal-distance predecessors. Query ranges exclude `x`'s own rank (`m - r` and `r - 1`), so equal values never serve as transitions and strictness holds. Both states fall back to `x` alone when no predecessor exists, since the trees start at `0`, making every single element a valid length-1 subsequence. Alternation is maintained by cross-referencing states: a descent may follow only an ascent-ending predecessor, and vice versa. The maximum over all `f[i][s]` covers every valid subsequence by its last index.

## Complexity

- **Time:** $O(n \log m)$ with $m \le n$ distinct values.
- **Space:** $O(n + m)$ for `f` and the trees.

## Edge cases

- `k = 1`: distance constraint vacuous; reduces to the classic alternating-sum DP.
- `k = n`: only the pair `(0, n-1)` qualifies, so the answer is at most a two-element pick.
- Single element: answer `nums[0]`.
- Duplicates: equal values cannot alternate with each other; the strict query ranges enforce this.
- Sums up to $10^{10}$: use 64-bit integers.