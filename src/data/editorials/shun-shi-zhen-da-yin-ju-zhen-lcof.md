Given an `m x n` matrix (either dimension may be zero), return all its elements in clockwise spiral order, starting at the top-left and moving right, then down, then left, then up, shrinking inward. With `m, n <= 100` the output has at most 10,000 entries, so the traversal itself must stay linear in `m * n`. The naive trap is a hand-rolled four-boundary loop: the top/bottom/left/right indices have subtle off-by-one interactions for non-square or degenerate matrices, and one too few checks duplicates the middle row or column. The reference avoids those boundary bugs entirely by simulating the walk over a visited grid.

## The key observation

The spiral is just a walk in the four directions right, down, left, up, cycling in that order. The next cell is legal while it is inside the grid and unseen; otherwise the walk turns clockwise exactly once. For a rectangle one turn is always enough while unvisited cells remain, because the visited region is a spiral band and the cell after the turn is the first one of the next side.

## Approach

Return `[]` when the matrix or its first row is empty. Keep `dirs = (0, 1, 0, -1, 0)` so direction `k` is `(dirs[k], dirs[k + 1])`. Mark every cell in an `m x n` Boolean grid as unvisited. Start at `(0, 0)` with `k = 0` and repeat `m * n` times: append `matrix[i][j]`, mark it visited, compute the candidate `(x, y)`; if it is out of bounds or visited, advance `k = (k + 1) % 4` and recompute. Then move to `(x, y)`.

```text
if matrix is empty or matrix[0] is empty: return []
dirs = (0, 1, 0, -1, 0)
vis = m x n grid of false
i = j = k = 0
ans = []
repeat m * n times:
    ans.append(matrix[i][j])
    vis[i][j] = true
    x, y = i + dirs[k], j + dirs[k + 1]
    if (x, y) is outside the grid or vis[x][y]:
        k = (k + 1) % 4
        x, y = i + dirs[k], j + dirs[k + 1]
    i, j = x, y
return ans
```

Correctness: at the start of each iteration, `(i, j)` is in bounds and unvisited, and `ans` holds the first `t` cells of the spiral, with exactly those cells marked visited. Appending and marking preserves that. If fewer than `m * n` cells have been taken, the next cell in the current direction is free, or the turn to the next direction is free, so the walk never gets stuck; the spiral order is exactly the order in which the walk first reaches each cell. After `m * n` iterations every cell has been emitted exactly once.

## Complexity

- **Time:** $O(mn)$ - each cell is emitted once and each move is $O(1)$.
- **Space:** $O(mn)$ for the visited grid, plus $O(mn)$ for the output.

## Edge cases

- `matrix = []` or `matrix = [[]]`: returns `[]`.
- A single row: sweeps left to right and stops.
- A single column: sweeps top to bottom.
- `1 x 1`: returns the only element.
- Non-square matrices: the visited check handles the shorter sides without special cases.
- Square matrices: the final center cell is reached without a turn into a visited cell.
