You are given an `m x n` grid of non-negative integers and a positive integer `k`. An island is a maximal group of positive cells connected 4-directionally, and its total value is the sum of its cells. Count the islands whose total value is divisible by `k`. The grid has at most 10^5 cells and each cell can be 10^6, so one island's total can reach 10^11 - it does not fit in a 32-bit integer. The naive trap is marking cells visited only after the recursive calls return: a cell with two visited neighbors is then summed twice, or recursed into forever. A second trap is treating zeros as ordinary cells.

## Approach

Scan every cell. When a positive cell is found, flood fill from it, summing values and zeroing each cell as it is entered. Zero doubles as the visited mark: land values are positive, so a zeroed cell is never entered again, and the sum of the fill is exactly the island's total. Increment the answer when that total is divisible by `k`.

```text
dfs(i, j):
    s = grid[i][j]
    grid[i][j] = 0
    for each 4-directional neighbor (x, y):
        if in bounds and grid[x][y] > 0:
            s += dfs(x, y)
    return s

ans = 0
for i, j:
    if grid[i][j] > 0 and dfs(i, j) % k == 0:
        ans += 1
return ans
```

The outer scan only starts a fill on a positive cell that no earlier fill consumed, so it starts exactly once per island. Inside the fill, marking happens before recursing, and only positive, in-bounds neighbors are entered, so the call tree is exactly the set of cells reachable from the start through positive cells - the island - and each is added to the total exactly once. Thus `dfs` returns precisely the island's total value, and the scan counts each island once, adding it iff its total is a multiple of `k`. The zeroing also makes the visited state persistent across the outer scan, so no separate `visited` matrix is needed.

## Complexity

- **Time:** `O(m n)` - every cell is entered at most once and its four neighbors are inspected from it.
- **Space:** `O(m n)` worst case for the recursion stack on a snake-shaped island; the grid is mutated in place, so no extra visited matrix.

## Edge cases

- No positive cells: the answer is `0`.
- `k = 1`: every island counts, since every integer is divisible by 1.
- A single island spanning the whole grid.
- A single row or a single column - bounds checks handle both without special cases.
- Large cell values: the total needs 64-bit arithmetic in languages with fixed-width integers (the Java solution accumulates in `long`).
- Adjacent islands are impossible by definition: two positive cells sharing an edge belong to the same island.
