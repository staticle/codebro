Pick at least `k` non-overlapping windows of length `x` and make each window constant, minimizing the total number of `±1` edits. The trap is a greedy choice of windows: which windows are cheapest depends on where earlier ones ended, and overlaps can make a locally good window ruin the next. With `k <= 15` and `n` up to `10^5`, the constraints point at a DP over positions and windows, with the per-window cost maintained on the fly.

## The key observation

For a fixed window, the cheapest common value is its median, and the cost is `sum |v - median|`. As the window slides one step, only one value leaves and one enters, so a structure keeping the values in two ordered halves - lower half `l`, upper half `r`, with their sums - can report the median cost in logarithmic-ish time. Then `f[i][j]`, the minimum cost to fit `j` windows inside the first `i` positions, either skips position `i-1` or ends a window at it and recurses on `i - x`.

## Approach

- Keep the two halves balanced: `|l| = |r|` or `|l| = |r| + 1`, so the median is `max(l)`.
- Cost query: `|l| * median - sum(l) + sum(r) - |r| * median`.
- Slide a window of length `x`; at position `i` it covers `nums[i-x..i-1]`, whose cost is `w`.
- DP: `f[i][j] = f[i-1][j]` or `f[i-x][j-1] + w` when `i >= x` and `j > 0`.
- Answer `f[n][k]` with `f[0][0] = 0` and the rest infinity.

```text
f = (n+1) x (k+1) filled with INF; f[0][0] = 0
window = MedianCost()
for i = 1 .. n:
    window.add(nums[i-1])
    w = window.cost()
    for j = 0 .. k:
        f[i][j] = f[i-1][j]
        if j > 0 and i >= x:
            f[i][j] = min(f[i][j], f[i-x][j-1] + w)
    if i >= x: window.remove(nums[i-x])
return f[n][k]
```

The median minimizes the sum of absolute deviations, so `w` is the exact cost of equalizing the current window. The DP invariant is that `f[i][j]` is the minimum cost of `j` disjoint windows inside `[0, i)`. Any optimal selection either does not use position `i-1` (value `f[i-1][j]`) or contains a window ending at `i-1`; since windows have fixed length `x`, that window occupies `[i-x, i-1)`, and the remaining `j-1` windows lie in `[0, i-x)` by disjointness (value `f[i-x][j-1] + w`). These two cases cover all selections, so the recurrence is exact. The requirement is "at least `k`" windows: `f[n][j]` is non-decreasing in `j` because a solution with `j+1` windows can drop one, so `f[n][k]` is already the best over all `j >= k`.

## Complexity

- **Time:** `O(nk)` for the DP plus the sliding-median maintenance: `O(n x)` worst case with sorted lists (each insertion shifts up to `x` elements), or `O(n log x)` with balanced trees.
- **Space:** `O(nk)` for the table and `O(x)` for the two halves.

## Edge cases

- `k * x = n`: the only choice is the whole array split into `k` consecutive windows; the DP still explores it.
- Negative values: medians and sums work unchanged; costs are non-negative.
- `x = n`: one window at most, so `k = 1`; cost of the whole array.
- Duplicate values: they belong to either half, and the cost formula stays correct.
- Large sums: costs reach about `10^14`, so use 64-bit integers.
