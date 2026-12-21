For every cell `(r, c)` of a grid of at most $50 \times 50$, count the distinct values strictly above-left on its main diagonal and strictly below-right on the same diagonal, then output the absolute difference. The grid is tiny - $O(mn\min(m,n))$ is at most about $125000$ steps - so the intended solution is the direct one. The traps are correctness details: exclude the cell itself from both counts, stay on the single diagonal running top-left to bottom-right, and count distinct values rather than occurrences.

## Approach

For each cell, start a fresh hash set and step `(-1, -1)` while in bounds, adding each value; record the size. Clear the set, step `(+1, +1)` while in bounds, and record the size again. Write the absolute difference into the answer matrix. Stepping diagonally keeps `r - c` constant, which is exactly the diagonal through the cell.

```text
for i in 0 .. m-1:
    for j in 0 .. n-1:
        seen = empty set
        x, y = i - 1, j - 1
        while x >= 0 and y >= 0:
            seen.add(grid[x][y])
            x, y = x - 1, y - 1
        leftAbove = size(seen)
        seen.clear()
        x, y = i + 1, j + 1
        while x < m and y < n:
            seen.add(grid[x][y])
            x, y = x + 1, y + 1
        rightBelow = size(seen)
        answer[i][j] = abs(leftAbove - rightBelow)
```

Starting one step away excludes the cell itself, and each step changes both coordinates by one, so the first walk visits exactly the cells of the diagonal strictly above-left and the second exactly those strictly below-right. A set's size is by definition the number of distinct values, so the two counts match `leftAbove` and `rightBelow`, and their absolute difference is exactly the required `answer[r][c]`.

## Complexity

- **Time:** $O(mn \cdot \min(m,n))$ - each cell walks its diagonal in both directions.
- **Space:** $O(\min(m,n))$ for the set, plus $O(mn)$ for the answer matrix.

## Edge cases

- `1 x 1` grid: both walks are empty, answer `[[0]]`.
- Single row or single column: every diagonal holds at most one cell, so every difference is 0.
- Repeated values on a diagonal: the set counts them once.
- Rectangular grids: diagonals start on the top row or left column and end on the bottom row or right column; the bounds checks handle both ends.
- Values are at most 50, so a boolean array would also work, but a set is simpler and general.
