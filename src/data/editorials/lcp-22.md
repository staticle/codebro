Pick any sets of rows and columns of an $n \times n$ board and paint them black; count the choices that leave exactly `k` black cells. With `n <= 6` the naive trap is enumerating all $2^{2n}$ row/column subsets for every board (still small, but wasteful) or trying to reason cell by cell. The black-cell count depends only on how many rows and columns were picked.

## The key observation

If `i` rows and `j` columns are painted, inclusion-exclusion gives the covered cell count: `n(i + j)` counts the row and column cells, and the `i * j` intersections were counted twice, so the union has `n(i + j) - i * j` cells. The number of ways to choose which rows and columns is $\binom{n}{i}\binom{n}{j}$. So the answer is the sum of those products over all pairs satisfying the count equation.

## Approach

Handle `k == n * n` separately (return `1`), then loop over all `(i, j)` and accumulate binomials from Pascal's triangle.

```text
if k == n*n: return 1
C[i][j] = Pascal triangle up to n
ans = 0
for i in 0..n:
    for j in 0..n:
        if n*(i+j) - i*j == k:
            ans += C[n][i] * C[n][j]
return ans
```

Every painting produced by a choice of `i` rows and `j` columns has exactly `n(i+j) - ij` black cells, so it is counted at that pair, and each pair contributes exactly the number of distinct choices. The special case is needed for double counting: when `k = n * n` the all-black painting is produced by several pairs - `(n, 0)`, `(0, n)`, `(n, n)` and more - but it is a single painting. For `k < n * n` no such collision occurs: if `i = n` or `j = n` then `n(i+j) - ij = n^2`, so both are below `n`, and the fully black rows and columns of the result are exactly the chosen ones; the pair is recoverable and distinct pairs give distinct paintings.

## Complexity

- **Time:** $O(n^2)$ - two nested loops and constant-time table lookups.
- **Space:** $O(n^2)$ for the binomial table.

## Edge cases

- `k = 0`: only `(0, 0)`, answer `1` (paint nothing).
- `k = n * n`: `1` (all black).
- `k = 1` with `n >= 2`: `0`, since a full row or column paints at least `n >= 2` cells.
- `n = 1`: `k = 0` -> `1`, `k = 1 = n*n` -> `1`.
- Purely rows (`j = 0`) or purely columns (`i = 0`) are included by the loop.
- Impossible `k` values naturally sum to `0`.
