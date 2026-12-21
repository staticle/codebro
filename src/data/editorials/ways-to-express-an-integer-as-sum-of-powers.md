Count the sets of distinct positive integers whose `x`-th powers sum to `n`, modulo `10^9 + 7`. Since `n <= 300` and `x <= 5`, only bases `i` with `i^x <= n` can ever be used (`1`, `2`, `3` for `x = 5`), and `1^x = 1` for every `x`. The naive traps are counting ordered sums (compositions) instead of sets, allowing the same base more than once (an unbounded knapsack), or recursing over every base without pruning `i^x > n`, which wastes work exponentially.

## Approach

This is a subset-sum: the items are `1^x, 2^x, ..., n^x`, each usable at most once. Let `f[i][j]` be the number of ways to make sum `j` using a subset of the first `i` powers.

1. `f[0][0] = 1` (the empty subset) and `f[0][j] = 0` for `j > 0`.
2. For each base `i` with `k = i^x`: `f[i][j] = f[i-1][j]` (skip `i`), plus `f[i-1][j - k]` when `k <= j` (take `i` exactly once).
3. The answer is `f[n][n]` - `n` bases are enough because base `i > n` has `i^x > n`.

```text
numberOfWays(n, x):
    mod = 10^9 + 7
    f = (n + 1) x (n + 1) table of zeros
    f[0][0] = 1
    for i in 1 .. n:
        k = i^x
        for j in 0 .. n:
            f[i][j] = f[i-1][j]
            if k <= j:
                f[i][j] = (f[i][j] + f[i-1][j-k]) % mod
    return f[n][n]
```

The invariant is: `f[i][j]` equals the number of subsets of `{1^x, ..., i^x}` whose sum is `j`. It holds for `i = 0` by definition. For the step, every subset either omits `i` - counted by `f[i-1][j]` - or contains it exactly once, in which case removing `i` leaves a subset of the first `i - 1` powers summing to `j - k`, counted by `f[i-1][j-k]`. These cases are disjoint and exhaustive, and because the body only reads row `i - 1`, a base is never reused within a subset. At `i = n` every base that can participate has been considered, so `f[n][n]` is exactly the number of valid sets. The modulo is applied at each addition.

## Complexity

- **Time:** `O(n^2)` - `n` bases times `n + 1` sums.
- **Space:** `O(n^2)` for the table; a single rolling row updated backwards needs only `O(n)`.

## Edge cases

- `x = 1`: the number of partitions of `n` into distinct parts.
- `n = 1`: one way (`1^x`), for every `x`.
- `n = 2, x = 5`: zero - `1 + 1` is not allowed.
- Bases with `i^x > n`: the `k <= j` guard makes them no-ops; some languages also need a 64-bit `k` when computing `i^x`.
- The empty set only counts for `n = 0`, which is outside the constraints.
- Large counts wrap modulo `10^9 + 7`; no answer exceeds the modulus after reduction.
