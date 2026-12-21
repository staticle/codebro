Raise each building as much as possible without changing the silhouette seen from north, south, east or west. The west/east skyline is the row maxima and the north/south skyline is the column maxima; both are fixed by the original grid. With `n <= 50`, even a per-cell scan of its row and column is cheap, but there is no need to re-scan: the two arrays of maxima fully determine every cell's limit.

## The key observation

Cell `(i, j)` cannot exceed `rowMax[i]` (or the row's silhouette grows) nor `colMax[j]` (or the column's does). Raising every cell exactly to `min(rowMax[i], colMax[j])` changes no skyline, so this bound is tight.

## Approach

- One pass over the grid computes `rowMax[i]` and `colMax[j]`.
- A second pass adds `min(rowMax[i], colMax[j]) - grid[i][j]` for each cell.
- Return the total.

```text
rowMax = [0] * m
colMax = [0] * n
for i, j:
    rowMax[i] = max(rowMax[i], grid[i][j])
    colMax[j] = max(colMax[j], grid[i][j])
ans = 0
for i, j:
    ans += min(rowMax[i], colMax[j]) - grid[i][j]
return ans
```

For the upper bound, any skyline-preserving grid keeps the maximum of each row and column: heights only increase, so a maximum cannot shrink, and it cannot grow past the original one without changing that skyline. Hence every cell is at most `min(rowMax[i], colMax[j])`, and the sum of those differences is an upper bound on the total increase. It is achieved by setting each cell to that minimum: in row `i`, take a column `j*` where `rowMax[i]` is attained; `colMax[j*] >= grid[i][j*] = rowMax[i]`, so the new value there is `rowMax[i]` and the row's maximum is unchanged. The same argument with roles swapped preserves every column maximum. Both skylines are therefore intact and the upper bound is met.

## Complexity

- **Time:** `O(m n)` - two passes over the grid.
- **Space:** `O(m + n)` for the maxima.

## Edge cases

- All zeros: every limit is `0`, answer `0`.
- A cell already at its limit: contributes nothing.
- Ties between row and column maxima: `min` handles them.
- The globally tallest building: both of its maxima equal its height, so it stays put.
- Rectangular grids work unchanged, though the constraints specify a square one.
