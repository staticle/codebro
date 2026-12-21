Given `[width, height]` pairs, find the longest chain where each envelope is strictly larger than the previous one in both dimensions. There can be $10^5$ envelopes. The naive trap is longest-path DP over the "fits" relation: $O(n^2)$, too slow. A second trap is treating this as a plain 2D longest increasing subsequence with a careless sort: envelopes of equal width must never chain, no matter their heights.

## The key observation

Sort by width ascending, so any valid chain is a subsequence of the sorted order. Ties are the problem: with equal widths sorted by height ascending, two same-width envelopes could form an apparently increasing height pair and be counted as a chain. Sorting equal widths by height descending removes that: same-width envelopes appear in strictly decreasing height order, so a strictly increasing subsequence can pick at most one of them. The problem is then a one-dimensional LIS on heights.

## Approach

1. Sort by `(width ascending, height descending)`.
2. Run patience sorting on the heights. Keep `d`, where `d[L]` is the smallest tail height of an increasing subsequence of length `L + 1`.
3. For each height `h`: if `h > d[-1]`, append it (the LIS grows). Otherwise binary-search the first entry `>= h` and replace it with `h`.
4. The answer is the length of `d`.

```text
sort envelopes by (w asc, h desc)
d = [envelopes[0][1]]
for each h in the remaining heights:
    if h > d[-1]:
        append h to d
    else:
        d[lower_bound(d, h)] = h
return len(d)
```

The C++ reference has a defensive `if (idx == d.size()) idx = 0` after the lower bound; it can never fire, because the replace branch is only taken when `h <= d[-1]`, so a lower bound always exists in range.

Any valid chain has strictly increasing widths, so after sorting it is a subsequence; its heights are strictly increasing too, so it is an increasing subsequence of heights. Conversely, an increasing subsequence of heights has non-decreasing widths, and two equal widths cannot both appear (their heights are ordered descending), so its widths are strictly increasing as well - a valid chain. The LIS routine maintains the standard invariant that `d` is sorted and `d[L]` is the minimal tail of an increasing subsequence of length `L + 1`, so its length is the LIS length.

## Complexity

- **Time:** `O(n log n)` - the sort plus one binary search per envelope.
- **Space:** `O(n)` for the sort and the `d` array.

## Edge cases

- A single envelope: returns 1.
- All envelopes identical: returns 1; the equal-width block is entirely decreasing in height.
- Same width, different heights: at most one can be used.
- Same height, different widths: at most one, since heights must strictly increase.
- Already ascending: the LIS grows to `n`.
- `[[5,4],[6,4],[6,7],[2,3]]`: sorted heights are `3,4,7,4`, whose LIS is 3.
