Find the largest axis-aligned square of `1`s in a binary matrix and return its area. With up to `300 x 300` cells, testing every top-left corner and every size is `O(m * n * min(m, n)^2)` in the worst case - far too slow. The structure that saves us is that squares are built from smaller squares: a square ending at a cell can only be one larger than the squares ending at its top, left and diagonal neighbours.

## Approach

Let `dp[i + 1][j + 1]` be the side length of the largest all-ones square whose bottom-right corner is cell `(i, j)` (the extra row and column of zeros remove boundary checks). If `matrix[i][j] == '0'`, the entry stays `0`. Otherwise:

```text
dp[i + 1][j + 1] = min(dp[i][j + 1], dp[i + 1][j], dp[i][j]) + 1
```

Those three neighbours are the cell above, the cell to the left, and the diagonal. Track the maximum side seen, and return its square as the area.

```text
m, n = dimensions
dp = (m + 1) x (n + 1) zeros
best = 0
for i in 0 .. m-1:
    for j in 0 .. n-1:
        if matrix[i][j] == '1':
            dp[i + 1][j + 1] = min(dp[i][j + 1], dp[i + 1][j], dp[i][j]) + 1
            best = max(best, dp[i + 1][j + 1])
return best * best
```

The invariant is that `dp[i + 1][j + 1]` is exactly the largest square side ending at `(i, j)`, proved by induction. If it is `s + 1`, the square of side `s + 1` contains squares of side `s` ending at the three neighbours, so each of their entries is at least `s`. Conversely, if all three are at least `s`, their squares together with the current cell tile a full `(s + 1) x (s + 1)` square of ones. So the side is `min(...) + 1`, and the answer is the largest side squared.

## Complexity

- **Time:** `O(m * n)` - one constant-time transition per cell.
- **Space:** `O(m * n)` for the table; keeping only the previous row and the running left/diagonal values reduces it to `O(n)`.

## Edge cases

- All zeros: `best = 0`, answer `0`.
- A single `'1'`: side `1`, answer `1`.
- One row or one column: no square can exceed side `1`.
- A full `m x n` block of ones: answer `min(m, n)^2`.
- A `1` surrounded by zeros: the minimum of the three neighbours is zero, giving side `1`.
