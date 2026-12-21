Given `n`, return the fewest perfect squares (repetition allowed) whose sum is `n`, with `n` up to `10^4`. The naive trap is greedy: always take the largest square that fits. For `n = 12` that gives `9 + 1 + 1 + 1`, four squares, while `4 + 4 + 4` uses three. The constraint that matters is that the same square may be reused, which makes this an unbounded knapsack over the square values `1^2, 2^2, ..., floor(sqrt(n))^2`, minimized instead of maximized.

## Approach

Let `m = floor(sqrt(n))` and define `f[i][j]` as the minimum number of squares, using only `1^2..i^2`, that sum to `j`. Only `f[0][0] = 0` is reachable initially; every other entry starts at infinity.

Fill row by row. For each square value `i^2` and each amount `j`:

- Skip the square: `f[i][j] = f[i-1][j]`.
- Use one more copy, if `j >= i^2`: `f[i][j] = min(f[i][j], f[i][j - i^2] + 1)`.

Staying in row `i` after using the square is what allows unlimited copies. The answer is `f[m][n]`.

```text
m = floor(sqrt(n))
f[0][0] = 0, all other f[0][j] = infinity
for i = 1 to m:
    for j = 0 to n:
        f[i][j] = f[i - 1][j]
        if j >= i * i:
            f[i][j] = min(f[i][j], f[i][j - i * i] + 1)
return f[m][n]
```

Every representation of `j` as a sum of squares from `1^2..i^2` either omits `i^2` entirely - covered by the first case - or contains at least one `i^2`; removing one copy leaves a representation of `j - i^2` using the same allowed squares, which the second case adds back. By induction on `i` and `j`, `f[i][j]` is the true minimum. Since `1^2` is available, every amount is reachable and the final answer is finite.

## Complexity

- **Time:** `O(m * n) = O(n sqrt(n))` - one constant-time transition per table cell; about `10^6` cells at the limit.
- **Space:** `O(m * n) = O(n sqrt(n))` for the full table as written. Each row depends only on the previous row and itself, so keeping one row reduces this to `O(n)`.

## Edge cases

- `n = 1`: returns 1, the only representation.
- `n` a perfect square: returns 1 by taking `i = sqrt(n)`, `j = n`.
- `n = 12`: returns 3, beating the greedy 4.
- `n = 13`: returns 2 (`4 + 9`).
- Lagrange's four-square theorem guarantees the answer is at most 4 for every `n`, which is a useful sanity bound, not something the DP relies on.
- `n = 10^4`: returns 1, since `100^2 = 10^4`.
