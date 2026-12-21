You are building a wall `height` rows tall and `width` units wide from an unlimited supply of 1-unit-tall bricks of the given widths, and it is sturdy only if adjacent rows never share a joint except at the two ends. Count the walls modulo `10^9 + 7`. Width is at most 10 and height at most 100, so rows are cheap to enumerate but walls are not: with up to 512 row patterns, `512^100` walls is astronomical. The trap is enumerating rows independently and then checking pairs on the fly inside an exponential search; the joints are the only thing that matters, so precompute which rows can be adjacent and then count with dynamic programming.

## The key observation

A row is a composition of `width` into brick widths, and everything about it relevant to sturdiness is the set of internal joint positions (prefix sums of the bricks). Two adjacent rows are compatible exactly when their joint sets are disjoint - the ends always meet and are exempt. So the problem collapses to counting walks of length `height - 1` in a graph whose vertices are row patterns and whose edges are compatible pairs.

## Approach

Generate every pattern summing to `width` with a DFS, build the compatibility graph by testing each pair (merging their prefix sums and rejecting when an internal boundary coincides), then do a layered DP: `dp[0][p] = 1` for every pattern (a single row is always sturdy) and `dp[r][p] = sum of dp[r-1][q]` over neighbors `q` of `p`. The answer is the sum over the last layer. A pattern is compatible with itself only if it has a single brick, since a multi-brick row shares its own joints.

```text
patterns = all sequences of bricks summing exactly to width

compatible(a, b):
    merge the prefix sums of a and b
    if an internal prefix sum is equal: return false
    return true

dp[0][p] = 1 for all p
for r in 1..height-1:
    dp[r][p] = sum(dp[r-1][q] for q compatible with p) mod 1e9+7
return sum(dp[height-1]) mod 1e9+7
```

The invariant is that `dp[r][p]` is the number of sturdy walls of `r + 1` rows whose top row is `p`: each such wall is a sturdy wall of `r` rows topped by `q`, extended with one compatible row `p`, and compatibility is pairwise (only adjacent rows interact), so no history beyond the last row is needed. The base case counts one wall per single row, and summing over final rows counts each wall exactly once.

## Complexity

- **Time:** `O(P^2 * width + height * P^2)` - at most `P = 512` patterns (`2^(width-1)` compositions at most) and 100 rows.
- **Space:** `O(P^2 + height * P)`, reducible to two DP layers.

## Edge cases

- No pattern sums to `width` (e.g. `width = 1`, `bricks = [5]`): returns 0.
- `height = 1`: returns the number of patterns - every single row is sturdy.
- A brick wider than `width` is simply never usable.
- `width = 1` with a brick of width 1: exactly one pattern, and it is self-compatible, so the answer is 1 for every height.
- Modulo arithmetic: apply it at every addition, the counts explode quickly.
