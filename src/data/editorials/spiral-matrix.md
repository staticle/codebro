Return every element of an `m x n` matrix in clockwise spiral order, starting at the top-left corner. The matrix is at most $10 \times 10$, so efficiency is not the issue; the constraint that matters is the shape - rows and columns differ, so the spiral ends in a row, a column or a single cell depending on the dimensions. The naive trap is hand-writing four boundary loops with shrinking bounds: it is easy to double-count the last row or column when `m` and `n` differ, or to miss the center.

## Approach

Simulate a walk instead of slicing the matrix. Keep a position `(i, j)`, a direction index `k`, and a `vis` matrix.

- `dirs = (0, 1, 0, -1, 0)` encodes the four moves as `(dr, dc)` pairs: right, down, left, up.
- Repeat `m * n` times: record `matrix[i][j]`, mark it visited, compute the next cell `(i + dr, j + dc)`; if it is outside the matrix or already visited, rotate clockwise with `k = (k + 1) % 4`; then step in the (possibly rotated) direction.

```text
dirs = (0, 1, 0, -1, 0)
vis = m x n of false
i = j = k = 0
ans = []
repeat m*n times:
    ans.append(matrix[i][j])
    vis[i][j] = true
    x, y = i + dirs[k], j + dirs[k+1]
    if x out of range or y out of range or vis[x][y]:
        k = (k + 1) % 4
    i += dirs[k]
    j += dirs[k+1]
return ans
```

Each cell is visited exactly once: it is recorded before being marked, and the walk only moves into in-bounds unvisited cells because it turns whenever the next cell fails either test. The direction cycle is clockwise, and a single right turn always suffices - when the current direction is blocked, the next clockwise direction points into the still-unvisited inner ring as long as unvisited cells remain - so the walk traces the outer ring, then the next, exactly matching spiral order. The loop count `m * n` guarantees termination even when the last cell has no valid neighbor.

## Complexity

- **Time:** $O(mn)$ - each cell is recorded once, constant work per cell.
- **Space:** $O(mn)$ for the visited matrix (the output itself is $O(mn)$); boundary-pointer variants avoid it, but the simulation is simpler.

## Edge cases

- Single cell: one element, no move.
- Single row `1 x n`: straight right; after the last cell the loop ends.
- Single column `m x 1`: the first turn happens immediately after the top cell.
- Non-square matrices, e.g. `3 x 4`: the spiral ends in the middle row rather than the center.
- Odd `min(m, n)`: the walk finishes at a single center cell.
