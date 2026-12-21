For each cell of an `m x n` matrix (both at most 100), sum the submatrix `i - k .. i + k` by `j - k .. j + k`, clipped to the matrix. Recomputing that rectangle per cell costs up to `O(m n k^2)` - about `10^8` additions at the limits - which is the naive trap. A 2D prefix sum turns each rectangle into four lookups.

## Approach

- Build `S` of size `(m + 1) x (n + 1)` with `S[i + 1][j + 1] = S[i][j + 1] + S[i + 1][j] - S[i][j] + mat[i][j]`.
- For each cell `(i, j)`, clamp the rectangle: `x1 = max(i - k, 0)`, `y1 = max(j - k, 0)`, `x2 = min(i + k, m - 1)`, `y2 = min(j + k, n - 1)`.
- The answer is `S[x2 + 1][y2 + 1] - S[x1][y2 + 1] - S[x2 + 1][y1] + S[x1][y1]`.

```text
S = (m + 1) x (n + 1) zeros
for i in 0..m-1, j in 0..n-1:
    S[i + 1][j + 1] = S[i][j + 1] + S[i + 1][j] - S[i][j] + mat[i][j]
ans = m x n
for i in 0..m-1, j in 0..n-1:
    x1 = max(i - k, 0); y1 = max(j - k, 0)
    x2 = min(i + k, m - 1); y2 = min(j + k, n - 1)
    ans[i][j] = S[x2 + 1][y2 + 1] - S[x1][y2 + 1] - S[x2 + 1][y1] + S[x1][y1]
return ans
```

`S[i][j]` equals the sum of `mat[0..i-1][0..j-1]` by induction - the two overlapping sums are added and their intersection subtracted once. The standard inclusion-exclusion for a rectangle `[x1..x2] x [y1..y2]` is `S[x2+1][y2+1] - S[x1][y2+1] - S[x2+1][y1] + S[x1][y1]`, and clamping makes the rectangle exactly the intersection of the requested block with the matrix, as the problem requires.

## Complexity

- **Time:** `O(m n)` - constant work per cell for both the prefix construction and the queries.
- **Space:** `O(m n)` for the prefix matrix, plus the output.

## Edge cases

- `k` at least the larger dimension: every cell clamps to the full matrix, so all answers equal the total sum.
- `k = 1`: interior cells get a 3x3 block; corners get 2x2.
- `1 x 1` matrix: the single answer is `mat[0][0]` for any `k >= 0`.
- Non-square matrices: row and column bounds are clamped independently.
- Border cells: `max`/`min` prevent out-of-range indices.
- Values are positive per constraints, but the formula works for any integers.
