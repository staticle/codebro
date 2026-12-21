Sum both diagonals of a square matrix, counting cells that lie on both only once. The overlap can only be the center, and only when `n` is odd. The trap is subtracting a "center" unconditionally, which corrupts even-sized matrices, or using a set when the geometry is trivial.

## Approach

- For every row `i`, the primary diagonal cell is `(i, i)` and the secondary diagonal cell is `(i, n-1-i)`.
- Add the primary cell always.
- Add the secondary cell only when its column differs from `i`.
- Return the accumulated total.

```text
ans = 0
n = len(mat)
for i = 0 to n-1:
    j = n - 1 - i
    ans += mat[i][i]
    if j != i: ans += mat[i][j]
return ans
```

Every primary-diagonal cell has the form `(i, i)` and every secondary-diagonal cell has the form `(i, n-1-i)`, so the loop visits exactly the required cells, one row at a time. The secondary column `j` starts at `n-1` for the first row and decreases by one per row, meeting the primary column exactly in the middle. They coincide when `i = n-1-i`, i.e. `2i = n-1`, which has an integer solution only for odd `n`, at `i = (n-1)/2`. The guard counts that cell once and counts every other required cell exactly once. A separate subtraction of the center would be wrong for even `n`, where no overlap exists, and a set-based solution would do more work for no benefit.

## Complexity

- **Time:** `O(n)` - one row per iteration, with constant work in each.
- **Space:** `O(1)` - only the running sum, no auxiliary set or matrix.

## Edge cases

- `1 x 1` matrix: the single cell is added once by the primary term and skipped by the guard.
- Even `n`: the diagonals never share a cell, so both are fully added.
- Odd `n`: the center is added exactly once.
- Values are positive by constraint, but the logic is independent of sign and would also handle zeros or negatives.
