Given an `m x n` binary matrix, return the length of the longest line of consecutive ones, where a line may be horizontal, vertical, diagonal (top-left to bottom-right) or anti-diagonal (top-right to bottom-left). The area is at most `10^4` cells, but each dimension can individually be `10^4`, so thin matrices are possible. The naive trap is, for every `1`, walking each of the four directions to count its run: long lines are re-walked from every cell on them, giving `O(mn * max(m,n))` work. Dynamic programming computes, for each cell, the run length ending there in each direction, reusing the neighbor one step back.

## Approach

1. Use four tables padded by one zero row and column on each side, so indices `1..m` and `1..n` address the matrix.
2. For a cell `(i, j)` containing `1`, the vertical run is `up[i][j] = up[i-1][j] + 1`, continuing the run from above.
3. The horizontal run is `left[i][j] = left[i][j-1] + 1`, the diagonal run is `diag[i][j] = diag[i-1][j-1] + 1`, and the anti-diagonal run is `anti[i][j] = anti[i-1][j+1] + 1`.
4. Update the answer with the maximum of the four values.
5. Cells containing `0` keep all four entries at `0`, which breaks every run passing through them.

```text
longestLine(mat):
    m = mat.length
    n = mat[0].length
    up   = zeros((m + 2) x (n + 2))
    left = zeros((m + 2) x (n + 2))
    diag = zeros((m + 2) x (n + 2))
    anti = zeros((m + 2) x (n + 2))
    ans = 0
    for i in 1..m:
        for j in 1..n:
            if mat[i-1][j-1] == 1:
                up[i][j]   = up[i-1][j] + 1
                left[i][j] = left[i][j-1] + 1
                diag[i][j] = diag[i-1][j-1] + 1
                anti[i][j] = anti[i-1][j+1] + 1
                ans = max(ans, up[i][j], left[i][j], diag[i][j], anti[i][j])
    return ans
```

For each direction, the entry at a `1` cell is one plus the run ending at the neighbor one step back; by induction it equals the length of the maximal consecutive run of ones ending at this cell in that direction. A `0` resets to `0`, which is correct because any run through it would contain a zero. Every maximal line run ends at some `1` cell in one of the four directions, so the maximum over all entries and directions is the longest line. The padding makes out-of-bounds neighbors behave as "no run" - in particular the anti-diagonal reads column `j+1`, so the right padding is what avoids a bounds check at the last column.

## Complexity

- **Time:** `O(mn)` - each cell updates four constant-time entries.
- **Space:** `O(mn)` for the four padded tables. Rolling rows would reduce this to `O(n)`, but the reference keeps full tables.

## Edge cases

- All zeros: the answer is `0`.
- A single row: the longest horizontal run wins, with vertical runs of length at most one.
- A single column: the longest vertical run wins.
- `1 x 1` containing `1`: `1`.
- Anti-diagonal touching the right edge: the extra column keeps `j+1` in range.
- Very thin matrices such as `1 x 10000`: the work stays linear in the area.
