Same counting problem as the first version, with counts and `limit` raised to 1000: count binary arrays with exactly `zero` zeros and `one` ones where no run is longer than `limit`, modulo $10^9+7$. The combinatorial explosion is what matters - $\binom{2000}{1000}$ arrays - so the solution must count by state, and the state has to stay small enough to fill for the largest input.

## The key observation

"Every subarray longer than `limit` contains both digits" means no run exceeds `limit`. A completion can be described by how many zeros and ones remain plus the digit that must come next, which gives `2(zero+1)(one+1)` states - about two million. Each state has an `O(1)` recurrence, so the whole table is cheap; the practical traps are recursion depth (up to 2000 frames) and modular arithmetic.

## Approach

`dfs(i, j, k)` counts valid completions with `i` zeros and `j` ones left, where the next digit is `k`.

- Base: if `i == 0`, the rest is `j` ones, valid iff `k == 1` and `j <= limit`; symmetrically if `j == 0`.
- For `k == 0`: `dfs(i-1, j, 0) + dfs(i-1, j, 1)`, minus `dfs(i-limit-1, j, 1)` when `i > limit`, which removes completions whose run of zeros is too long (they begin with `limit+1` zeros and then a one).
- For `k == 1`: the mirrored recurrence with `j`.

The reference keeps the top-down memoized form with a three-dimensional table and takes everything modulo the prime. With two million states, an iterative fill works equally well and avoids deep recursion; Python's default recursion limit is a real concern at `zero + one = 2000`.

```text
dfs(i, j, k):
    if i == 0: return (k == 1 and j <= limit) ? 1 : 0
    if j == 0: return (k == 0 and i <= limit) ? 1 : 0
    if memo[i][j][k] is set: return memo[i][j][k]
    if k == 0:
        res = dfs(i-1, j, 0) + dfs(i-1, j, 1)
        if i - limit - 1 >= 0: res -= dfs(i - limit - 1, j, 1)
    else:
        res = dfs(i, j-1, 0) + dfs(i, j-1, 1)
        if j - limit - 1 >= 0: res -= dfs(i, j - limit - 1, 0)
    memo[i][j][k] = res mod (10^9 + 7)
    return memo[i][j][k]

return (dfs(zero, one, 0) + dfs(zero, one, 1)) mod (10^9 + 7)
```

The invariant is the same by induction on `i + j`: the two positive terms count all completions starting with `k`, and the negative term removes exactly those whose initial run of `k` exceeds `limit`, because such a completion has the form `k^(limit+1)` followed by something starting with the other digit. Base cases count the one-color suffix. All arithmetic is modulo the prime; the subtraction is kept non-negative by adding the modulus, as the Java reference does, and the Java base returns zero for negative indices instead of guarding each call.

## Complexity

- **Time:** `O(zero * one)` - at most `2 * 1001 * 1001` states, each constant work.
- **Space:** `O(zero * one)` for the table; the recursion stack adds `O(zero + one)`.

## Edge cases

- `limit >= max(zero, one)`: the answer is the binomial $\binom{zero+one}{zero}$ mod the prime.
- `limit = 1`: only alternating arrays survive (`2` when counts are equal, `1` when they differ by one, `0` otherwise).
- `zero = one = 1, limit = 2`: `2` (`01`, `10`).
- `zero = 3, one = 3, limit = 2`: `14`.
- Results exceed 32 bits before the modulo; the reference stores `long` values and casts at the end.
