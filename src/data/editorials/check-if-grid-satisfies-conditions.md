The grid is at most `10 x 10`, so there is nothing to optimize - the whole task is checking every adjacent pair exactly once. Each cell must equal the cell below it (when one exists) and differ from the cell to its right (when one exists). The naive traps are checking only rows or only columns, forgetting the bounds check for the last row and last column, and confusing the two directions: vertical neighbors must be equal, horizontal neighbors must be different.

## Approach

Run a double loop over every cell and test both conditions inline, guarding each with its bounds check:

```text
m = number of rows
n = number of columns
for i in 0 .. m-1:
    for j in 0 .. n-1:
        if i + 1 < m and grid[i][j] != grid[i + 1][j]:
            return false
        if j + 1 < n and grid[i][j] == grid[i][j + 1]:
            return false
return true
```

An equivalent way to see the requirement: every column is constant, and any two adjacent columns differ in every row. The loop checks precisely those facts - the first condition forces each column to be constant, the second forbids equal horizontal neighbors - without building anything.

Every existing vertical pair and every existing horizontal pair is examined exactly once: the pair `(i, j)-(i+1, j)` is tested from its upper cell, and `(i, j)-(i, j+1)` from its left cell. Returning false happens only on an actual violation, so a false result is justified. If the loops finish, no pair violated its rule, so all cells satisfy both conditions and true is correct.

## Complexity

- **Time:** `O(m * n)` - one constant-work check per cell.
- **Space:** `O(1)` - no extra storage.

## Edge cases

- `1 x 1` grid: no neighbors exist, so the answer is `true`.
- Single row: every adjacent pair must differ; `[[1, 1]]` is `false`.
- Single column: the column must be constant; `[[1], [2], [3]]` is `false`.
- `[[1, 0, 2], [1, 0, 2]]` is `true` - columns constant, rows alternating.
- `[[1, 1, 1], [0, 0, 0]]` is `false` - equal horizontal neighbors, even though both columns are constant.
