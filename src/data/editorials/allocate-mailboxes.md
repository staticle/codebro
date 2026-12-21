Given house positions on a line and `k` mailboxes, place the mailboxes to minimize the sum over houses of the distance to the nearest mailbox. Positions are unique, `n <= 100`, and the answer fits in 32 bits. The naive traps are clustering greedily, trying all mailbox positions (the optimum sits at a house median, but there are still $\binom{n}{k}$ partitions), or running k-means, which finds a local optimum rather than the global one.

## The key observation

After sorting, some optimal solution has each mailbox serving a contiguous block of houses: if `a < b < c` with `a` and `c` served by one mailbox and `b` by another, reassigning `b` to the first cannot increase the total. Within a block `i..j` the best mailbox position is a median, and the resulting cost is

$$g[i][j] = g[i+1][j-1] + h[j] - h[i],$$

because the outermost houses `h[i]` and `h[j]` sit symmetrically around any median of the block and together contribute `h[j] - h[i]`.

## Approach

1. Sort `houses`; compute `g` for all intervals by increasing length using the recurrence, with `g[i][i] = 0`.
2. Let `dp[i][t]` be the minimum cost to serve houses `0..i` with `t` mailboxes.
3. `dp[i][1] = g[0][i]`; for `t = 2..min(k, i+1)`, try every split `p < i` of the last block: `dp[i][t] = min(dp[p][t-1] + g[p+1][i])`.
4. Return `dp[n-1][k]`.

```text
minDistance(houses, k):
    sort(houses); n = len(houses)
    g = n x n zeros
    for i = n-2 down to 0:
        for j = i+1 .. n-1:
            g[i][j] = g[i+1][j-1] + houses[j] - houses[i]
    dp = n x (k+1) filled with INF
    for i = 0 .. n-1:
        dp[i][1] = g[0][i]
        for t = 2 .. min(k, i+1):
            for p = 0 .. i-1:
                dp[i][t] = min(dp[i][t], dp[p][t-1] + g[p+1][i])
    return dp[n-1][k]
```

`g[i][j]` is the exact minimum for one mailbox on `i..j`: the median minimizes the sum of absolute deviations, and the recurrence telescopes the pairwise contributions outward. The `dp` recurrence enumerates every way to cut the sorted houses into `t` contiguous blocks, the last of which is `p+1..i`; by induction on `t`, `dp[i][t]` is the minimum over all such partitions. Since some optimal assignment is contiguous, the final answer is the global optimum, not merely the best contiguous partition.

## Complexity

- **Time:** `O(n^2 + k*n^2)` - interval costs, then a split loop for each house and mailbox count.
- **Space:** `O(n^2 + n*k)` for `g` and `dp`.

## Edge cases

- `k = 1`: the answer is `g[0][n-1]`, the median cost.
- `k = n`: each house gets its own mailbox, cost 0.
- `k > i+1` is unreachable and stays `INF`; `dp[n-1][k]` is finite because `k <= n`.
- A single house: 0.
- Very unequal gaps: blocks are chosen by the DP, not by gap greediness.
