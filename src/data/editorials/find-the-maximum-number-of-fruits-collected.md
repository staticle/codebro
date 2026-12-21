Three children start at three corners and must reach `(n-1, n-1)` in exactly `n-1` moves each, with different allowed step sets; fruits are collected once per room. Maximize the total. `n` reaches 1000, so enumerating paths is hopeless - the move counts and the geometry force something much more rigid.

## The key observation

The first child's moves each increase `i + j` by at most 2, and it must go from `0` to `2n - 2` in `n - 1` moves - so every move must be a diagonal step, and its path is forced to be the main diagonal `(0,0), (1,1), ..., (n-1,n-1)`.

The second child (from `(0, n-1)`) has every move increasing the row by exactly 1, so it visits exactly one cell per row. At row `i` it has `n-1-i` moves left and must finish at column `n-1`, so its column satisfies `j >= i`: it can never go below the diagonal. Symmetrically the third child always has `i >= j`. Hence the three paths only meet on the diagonal, which child one already owns; the other two are independent triangle problems.

## Approach

Run a max-path DP for child two on the strict upper triangle: `f[i][j] = fruits[i][j] + max(f[i-1][j-1], f[i-1][j], f[i-1][j+1])` for `j > i`, starting from `f[0][n-1]`. Its last value before the endpoint is `f[n-2][n-1]`. Reuse the matrix for child three on the lower triangle: `f[i][j] = fruits[i][j] + max(f[i-1][j-1], f[i][j-1], f[i+1][j-1])` for `i > j`, starting from `f[n-1][0]`, ending at `f[n-1][n-2]`. Add the diagonal sum.

```text
f = -inf matrix
f[0][n-1] = fruits[0][n-1]
for i in 1..n-1:
    for j in i+1..n-1:
        f[i][j] = fruits[i][j] + max(f[i-1][j-1], f[i-1][j], f[i-1][j+1] if j+1 < n)
f[n-1][0] = fruits[n-1][0]
for j in 1..n-1:
    for i in j+1..n-1:
        f[i][j] = fruits[i][j] + max(f[i-1][j-1], f[i][j-1], f[i+1][j-1] if i+1 < n)
return sum(fruits[i][i] for i in 0..n-1) + f[n-2][n-1] + f[n-1][n-2]
```

Each DP is a longest path over a DAG of cells ordered by row (respectively column), so it is exact on its triangle. Restricting to `j > i` loses nothing: a path that touches the diagonal is pinned to it afterward (from `(r,r)` the next column is at most `r+1`, while reachability forces at least `r+1`), and diagonal fruits are already collected by child one. The two triangles are disjoint, so the three collections never overlap and the sum is achievable.

## Complexity

- **Time:** `O(n^2)` - each triangle cell once.
- **Space:** `O(n^2)` for the DP matrix.

## Edge cases

- `n = 2`: the triangles are empty, and the formula returns all four cells: `fruits[0][0] + fruits[1][1] + fruits[0][1] + fruits[1][0]`.
- Zero fruits anywhere: the DP still finds a valid path.
- The endpoint `(n-1,n-1)` is counted once, in the diagonal sum; the triangle DPs stop one step before it.
- Non-negative fruits mean excluding the diagonal from the triangle DPs never loses value.
