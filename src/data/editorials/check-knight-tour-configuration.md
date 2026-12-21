The board is `n x n` and `grid[row][col]` is the visit number of that cell: the knight's route is already encoded in the matrix. A configuration is valid when the knight starts at the top-left cell and every move between consecutive visit numbers is a legal knight move; because the values are distinct and lie in `[0, n*n - 1]`, they form a permutation of all cells, so "visits every cell exactly once" is automatic. The naive trap is searching the board for a tour with BFS or DFS over knight moves - exponential work for no reason - or scanning cells in row-major order and comparing neighbors, which ignores the visit order entirely.

## Approach

Invert the numbering: build `pos[v] = (row, col)` for every cell. First require `grid[0][0] == 0`, since the tour must start at the top-left. Then walk `v` from `1` to `n*n - 1` and check that the step from `pos[v - 1]` to `pos[v]` changes the row and column by a `(1, 2)` or `(2, 1)` pair in absolute value.

```text
if grid[0][0] != 0:
    return false
n = len(grid)
pos = array of size n * n
for r in 0..n-1:
    for c in 0..n-1:
        pos[grid[r][c]] = (r, c)
for v in 1..n*n-1:
    (r1, c1) = pos[v - 1]
    (r2, c2) = pos[v]
    dr = abs(r1 - r2)
    dc = abs(c1 - c2)
    if not ((dr == 1 and dc == 2) or (dr == 2 and dc == 1)):
        return false
return true
```

Because the values are distinct and in range, `pos` is a bijection: every visit number appears exactly once, so `pos[v]` is well defined for every `v`. The loop checks exactly the definition's move condition for every consecutive pair, and the start check fixes the first cell. Together they are necessary and sufficient: a valid configuration satisfies both, and a grid satisfying both has a knight starting at the top-left visiting all cells in order with legal moves. No all-pairs check is needed - consecutive moves already determine the whole route.

## Complexity

- **Time:** `O(n^2)` - one pass to fill `pos`, one pass over the `n^2 - 1` steps.
- **Space:** `O(n^2)` for `pos`.

## Edge cases

- `grid[0][0] != 0`: false even if the rest is a perfect tour starting elsewhere.
- A single illegal step anywhere: false; the check stops at the first bad pair.
- `n = 3`: nine cells, eight moves to verify.
- A tour that is legal move-wise but starts at another cell: rejected by the start check.
- Large `n = 7`: 48 moves; the inversion array has 49 entries.
- Values are guaranteed unique, so no duplicate handling is needed.
