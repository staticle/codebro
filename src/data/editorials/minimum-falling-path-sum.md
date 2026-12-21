Given an `n x n` integer matrix, find the minimum sum of a falling path: start at any cell of the first row and move down one row at a time to the cell directly below, diagonally left, or diagonally right. With $n \le 100$ and values between `-100` and `100`, enumerating all $3^{n-1}$ paths is hopeless, and a greedy choice of the smallest neighbor fails because a locally cheap cell can lead into an expensive region - negative values make that even more misleading.

## Approach

Dynamic programming by rows. Let `f[j]` be the minimum sum of a falling path that ends at column `j` of the previous row. For the current row, the best path ending at column `j` must come from one of `j-1`, `j`, `j+1` (clamped to the grid), so:

```text
f = [0] * n
for row in matrix:
    g = [0] * n
    for j in range(n):
        l = max(0, j - 1)
        r = min(n, j + 2)
        g[j] = min(f[l:r]) + row[j]
    f = g
return min(f)
```

Initializing `f` to zeros works because the first row has no predecessor: every `f[j]` is `0`, so `g[j]` becomes just `matrix[0][j]`. After that, `g` is fully overwritten each row, so the initial zeros never leak into later rows. Only two rows are ever needed, which the references exploit by swapping `f` and `g`.

## Correctness

Claim: after processing the first `r` rows, `f[j]` equals the minimum sum of any falling path ending at cell `(r-1, j)`. For `r = 1` this is just the cell value, matching the zero-filled base. For a later row, any falling path ending at `(r, j)` came from column `j-1`, `j`, or `j+1` of row `r-1`, and by induction the cheapest such prefix is `min(f[l:r])`; adding the cell value gives the cheapest path ending there. Every path is considered, and every candidate is a real path, so the recurrence is exact. Taking the minimum over the last row gives the answer.

## Complexity

- **Time:** `O(n^2)` - each of the $n$ cells is processed once, with a constant-size window minimum.
- **Space:** `O(n)` - two rolling rows; the input matrix is not modified.

## Edge cases

- `n = 1`: the answer is the single value, and `min(f)` returns it.
- All values negative: the DP correctly prefers the least-negative accumulated sum rather than any greedy shortest step.
- Single column: `l = r = 0`, so every row only moves straight down.
- Boundary columns: clamping `l` and `r` drops the nonexistent diagonal.
- All values positive: the answer is the minimum of the first row plus a cheapest descent, not simply the global minimum cell.
- Ties: `min` picks any of them, and all yield the same sum.
