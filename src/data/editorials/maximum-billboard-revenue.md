We choose billboard cities spaced at least `gap` apart, with at most one digital billboard that earns `boost * revenue[i]` but must sit at least `2 * gap` from every other billboard. With `n` up to `10^5`, trying every digital city and re-solving interval scheduling around it is `O(n^2 log n)`. Two prefix/suffix DPs plus binary search bring it to `O(n log n)`.

## The key observation

Without the digital billboard this is weighted interval scheduling on a line: `left[i]` is the best revenue using the first `i` cities. The digital billboard at city `i` splits the problem cleanly - normal billboards to its left must be `2 * gap` away, normal billboards to its right likewise - and the left and right groups can never conflict with each other because they are more than `4 * gap` apart. So for each `i` we combine an optimal left part, the boosted revenue, and an optimal right part.

## Approach

Build `left` forward and `right` backward using `lower_bound` to find the first compatible city:

- `left[i + 1] = max(left[i], left[p] + revenue[i])` with `p = lower_bound(positions, positions[i] - gap + 1)`, so every city before `p` is at distance at least `gap`.
- `right[i] = max(right[i + 1], revenue[i] + right[q])` with `q = lower_bound(positions, positions[i] + gap)`.
- The answer starts at `left[n]` (no digital billboard) and takes the max over `i` of `left[p2] + boost * revenue[i] + right[q2]` with `p2`/`q2` using `2 * gap`.

```text
left[0] = 0
for i in 0..n-1:
    p = lower_bound(positions, positions[i] - gap + 1)
    left[i+1] = max(left[i], left[p] + revenue[i])

right[n] = 0
for i in n-1..0:
    q = lower_bound(positions, positions[i] + gap)
    right[i] = max(right[i+1], revenue[i] + right[q])

ans = left[n]
for i in 0..n-1:
    p = lower_bound(positions, positions[i] - 2*gap + 1)
    q = lower_bound(positions, positions[i] + 2*gap)
    ans = max(ans, left[p] + boost * revenue[i] + right[q])
return ans
```

The invariant is that `left[i]` is the maximum revenue from cities `0..i-1` with billboards pairwise at least `gap` apart: either city `i-1` is unused (`left[i]`) or it is used, in which case only cities before `p` may join, optimally `left[p]`, and the two cases are exhaustive. `right` is symmetric. For a digital city `i`, `p` and `q` are exactly the first cities at distance `2 * gap` on each side, so the three chosen parts are mutually compatible, and every valid configuration falls into one of the maximized cases: no digital billboard, or a particular digital city.

## Complexity

- **Time:** `O(n log n)` - three linear passes with binary searches.
- **Space:** `O(n)` for the two DP arrays.

## Edge cases

- `n = 1`: `left[n]` is the plain revenue and the digital candidate is `boost * revenue`, so the boosted value wins since `boost >= 1`.
- `boost = 1`: the digital billboard is never worse; the formula stays valid.
- Distances exactly `gap` or exactly `2 * gap` are allowed, which is why the searches use `+ 1` against the lower bound.
- Every city crowded: at most one billboard, and the best is `boost * max(revenue)`.
- Total revenue can exceed 32-bit (up to about `10^5 * 10^5` per side), so use 64-bit intermediates.
