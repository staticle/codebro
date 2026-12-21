`m` houses stand in a row, each must end with one of `n` colors; some are already painted, and painting house `i` with color `j` costs `cost[i][j-1]`. A neighborhood is a maximal run of equal colors, and we need exactly `target` neighborhoods at minimum total cost, or `-1`. With `m <= 100` and `n <= 20`, enumerating the `n^m` colorings is hopeless. The naive traps are greedy cheap painting (the neighborhood count is global), ignoring fixed houses, or keeping only the cheapest cost per position and losing the neighborhood count.

## Approach

Let `f[i][j][t]` be the minimum cost to paint houses `0..i` so that house `i` has color `j` and there are exactly `t` neighborhoods.

1. Base: house 0 forms one neighborhood. If it is unpainted, `f[0][j][1] = cost[0][j-1]` for every `j`; if it is painted `c`, only `f[0][c][1] = 0` is valid.
2. For each later house `i`, each color `j` it may take (`j = houses[i]` when fixed, otherwise any `j`), and each `t <= min(target, i+1)`, transition from every previous color `j0`: the same color keeps the count (`f[i-1][j0][t] + paint`), while a different color starts a new neighborhood (`f[i-1][j0][t-1] + paint`, only when `t > 1`).
3. `paint` is `cost[i][j-1]` when house `i` is unpainted, and `0` when it already has color `j`.
4. Answer: `min_j f[m-1][j][target]`, or `-1` if that is infinite.

```text
minCost(houses, cost, m, n, target):
    f = [m][n+1][target+1] filled with INF
    for j in 1..n:
        if houses[0] == 0: f[0][j][1] = cost[0][j-1]
        else if j == houses[0]: f[0][j][1] = 0
    for i in 1..m-1:
        for t in 1..min(target, i+1):
            for j in 1..n:
                if houses[i] != 0 and j != houses[i]: continue
                paint = (houses[i] == 0) ? cost[i][j-1] : 0
                for j0 in 1..n:
                    if j0 == j: f[i][j][t] = min(f[i][j][t], f[i-1][j0][t] + paint)
                    else if t > 1: f[i][j][t] = min(f[i][j][t], f[i-1][j0][t-1] + paint)
    ans = min(f[m-1][j][target] for j in 1..n)
    return (ans == INF) ? -1 : ans
```

The neighborhood count of a coloring equals 1 plus the number of adjacent pairs with different colors, which is exactly what the `j0 == j` / `j0 != j` split encodes. By induction on `i`, `f[i][j][t]` is the true minimum over all valid colorings of the prefix ending in color `j` with `t` neighborhoods: the transition examines every possible previous color and charges the correct cost, and fixed houses admit only their own color with zero cost. Taking the minimum over the last color at `t = target` is therefore optimal.

## Complexity

- **Time:** `O(m * n^2 * target)` - for each house, color, neighborhood count, and previous color.
- **Space:** `O(m * n * target)` for the table; it can be rolled to two layers, `O(n * target)`.

## Edge cases

- Already-painted houses forcing more than `target` neighborhoods (e.g. `[3,1,2,3]` with `target = 3`): unreachable, `-1`.
- `target > m`: impossible, `-1`.
- `target = 1`: all houses must share one color.
- A single house: the cheapest color, or `0` if painted, when `target = 1`.
- Large but valid costs (up to `10^6`): only `INF` means impossible, never a large finite value.
- A fixed color that leaves too few or too many neighborhoods for the remaining houses: those states stay `INF`.
