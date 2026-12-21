Each day one more cell floods with water, and you must find the last day on which a path over land still connects the top row to the bottom row. The grid has at most 2 * 10^4 cells, but there are just as many days, so rebuilding the grid and running BFS for every day costs O((rc)^2) - the trap. The property that saves you is monotonicity.

## The key observation

Crossability is monotone: if a path exists on day k, the very same path is still land on every earlier day. So the answer can be binary-searched with one BFS as the predicate. `check(k)` marks the first k flooded cells, then runs a multi-source BFS from every land cell in the top row; reaching any cell of the bottom row means a crossing exists.

## Approach

- Binary-search the day in `[1, row * col]`. Day 1 is always crossable because row, col ≥ 2 leaves at least one top-row cell dry, and the last day floods everything.
- `check(k)`: build an all-land grid, flood the first k cells (subtract 1 from the 1-based coordinates), seed the queue with the dry top-row cells (marking them visited), then BFS in four directions.
- Return true as soon as a dequeued cell lies in the bottom row.
- Use `mid = (l + r + 1) / 2`; if `check(mid)` set `l = mid`, otherwise `r = mid - 1`, and return l.

```text
check(k):
    g = grid of zeros
    for i in 0..k-1:
        g[cells[i].row - 1][cells[i].col - 1] = 1
    q = [(0, c) for c in 0..col-1 if g[0][c] == 0], marking them
    for (x, y) in q:
        if x == row - 1: return true
        for each 4-neighbor (nx, ny):
            if in bounds and g[nx][ny] == 0:
                g[nx][ny] = 1
                q.push((nx, ny))
    return false

l, r = 1, row * col
while l < r:
    mid = (l + r + 1) / 2
    if check(mid): l = mid
    else: r = mid - 1
return l
```

`check(k)` is exact: BFS from all dry top-row cells visits precisely the land cells reachable from the top, and it reports true exactly when one of them is in the bottom row. Monotonicity means the predicate is true on a prefix of days, and the `(l + r + 1) / 2` search keeps l on a known-true day and r below a known-false one, so on exit l is the last true day. Marking cells when they are enqueued keeps each cell in the queue at most once.

## Complexity

- **Time:** `O(row * col * log(row * col))` - each check is one BFS over the grid.
- **Space:** `O(row * col)` for the grid and queue.

## Edge cases

- The top row flooding completely early: the seed list is simply empty.
- A one-column-wide corridor is still found by the four-direction BFS.
- The final day floods everything, so `check(row * col)` is false and the search settles below it.
- `cells` is 1-based - subtracting 1 is essential.
- With row, col ≥ 2, day 1 is always a valid lower bound.
