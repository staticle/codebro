Given an `m x n` grid, from `(i, j)` you may move right to any `(i, k)` with `j < k <= j + grid[i][j]`, or down to any `(k, j)` with `i < k <= i + grid[i][j]`. Return the fewest visited cells from `(0, 0)` to `(m - 1, n - 1)` counting both ends, or `-1`. The product `m * n` is at most `10^5`, but a single row can hold all of it, so expanding every reachable cell from every cell is quadratic. The reference exploits that moves only go right and down: row-major order is a topological order, and min-heaps summarize the best predecessor per row and per column.

## The key observation

Every cell that can reach `(i, j)` lies earlier in row-major order, so one sweep can finalize distances. From row `i`, the only useful information is the smallest distance among processed cells `k < j` that can still reach column `j`, i.e. `k + grid[i][k] >= j`; the same holds for column `j` over rows `k < i`. A min-heap keyed by distance gives the minimum, discarding entries whose reach ended lazily from the top.

## Approach

- Fill `dist` with `-1`; set `dist[0][0] = 1`, since the start already counts.
- Keep one min-heap per row and one per column, holding `(distance, index)`.
- Visit cells in row-major order:
  - For row `i`, pop while the top satisfies `index + grid[i][index] < j`; if an entry remains, relax `dist[i][j]` with `top.distance + 1`.
  - For column `j`, pop while `index + grid[index][j] < i`; relax the same way, keeping the smaller value.
  - If `dist[i][j] != -1`, push `(dist[i][j], j)` into row `i`'s heap and `(dist[i][j], i)` into column `j`'s heap.
- Return `dist[m - 1][n - 1]`.

```text
dist = [-1] * (m, n)
dist[0][0] = 1
row = [min-heap] * m
col = [min-heap] * n

for i in 0..m-1:
    for j in 0..n-1:
        while row[i] and row[i].top.index + grid[i][row[i].top.index] < j:
            row[i].pop()
        if row[i]:
            d = row[i].top.dist + 1
            if dist[i][j] == -1 or d < dist[i][j]:
                dist[i][j] = d

        while col[j] and col[j].top.index + grid[col[j].top.index][j] < i:
            col[j].pop()
        if col[j]:
            d = col[j].top.dist + 1
            if dist[i][j] == -1 or d < dist[i][j]:
                dist[i][j] = d

        if dist[i][j] != -1:
            row[i].push((dist[i][j], j))
            col[j].push((dist[i][j], i))
return dist[m - 1][n - 1]
```

Invariant: when `(i, j)` is processed, every cell that can reach it has its final distance. After popping expired tops, the heap top is the minimum distance among unexpired predecessors, so the two relaxations give the best path whose last move was right and the best whose last move was down - and every path ends with exactly one of those. Induction over row-major order proves finality. Expired entries can never reach a later cell: reach limits are fixed and the index only increases.

## Complexity

- **Time:** `O(mn log(m + n))` - each cell is pushed into two heaps and popped from each at most once.
- **Space:** `O(mn)` for `dist`, plus `O(m + n)` heaps (each heap holds at most one entry per cell).

## Edge cases

- `1 x 1` grid: start equals end, answer `1`.
- Unreachable target: `dist` stays `-1`.
- `grid[i][j] = 0`: no moves from that cell, but the start still counts as visited.
- A single row or column: one heap family is trivial, and the other still handles all jumps.
- `m` or `n` up to `10^5` while the product is bounded: one (possibly empty) heap per line is still `O(m + n)`.
