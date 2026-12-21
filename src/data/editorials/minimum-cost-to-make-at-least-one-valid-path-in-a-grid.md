A robot starts at the top-left cell of an `m x n` grid in which every cell contains an arrow pointing right, left, down or up. Following the arrow of the cell you are standing on is free; leaving in any other direction means re-pointing that cell, which costs one, and each cell can be changed at most once. Find the minimum cost that makes at least one valid path from `(0, 0)` to `(m-1, n-1)`. With up to `100 x 100` cells the naive trap is a plain BFS treating every move as one step: that answers a different question (fewest moves), not the cheapest, and ignores that following arrows is free. Greedily walking arrows is also wrong - arrows can leave the grid or enter cycles.

## The key observation

The grid is a graph whose edges have weight 0 or 1: from `(i, j)` to an in-bounds neighbor, the edge costs 0 when it goes where the arrow points, and 1 otherwise. The answer is the shortest path from start to finish in a 0/1-weighted graph, which a 0-1 BFS solves with a deque: relax a 0-edge to the front, a 1-edge to the back, so the deque is always ordered by distance.

## Approach

The reference solution numbers directions `1..4` as right, left, down, up - exactly the sign values - and runs 0-1 BFS:

- Initialize a deque with `(0, 0, 0)` (row, column, cost) and a visited set.
- Pop from the left. If the cell was already visited, skip it; otherwise mark it visited.
- If it is the bottom-right cell, return its cost.
- For each direction `k` in `1..4`, compute the neighbor and keep it only if in bounds. If `grid[i][j] == k` the move follows the arrow, so push the neighbor to the front with the same cost; otherwise push it to the back with cost plus one.

```text
dirs = [(0,0), (0,1), (0,-1), (1,0), (-1,0)]
deque = [(0, 0, 0)]
visited = empty

while deque not empty:
    (i, j, d) = pop_left
    if (i, j) in visited: continue
    visited.add((i, j))
    if (i, j) == (m-1, n-1): return d
    for k in 1..4:
        (x, y) = (i + dirs[k].row, j + dirs[k].col)
        if in bounds:
            if grid[i][j] == k: push_front((x, y, d))
            else:              push_back((x, y, d + 1))
return -1
```

The cost of any path equals the number of cells where the departure direction differs from the stored arrow - each such cell is re-pointed once, and a path leaves each cell once. The deque invariant of 0-1 BFS is that entries are ordered by nondecreasing tentative cost with at most two distinct values; pushing 0-edges in front and 1-edges behind preserves it. Therefore the first time a cell is popped its cost is final, so the lazy visited check is safe even though a cell can be queued more than once. Popping the bottom-right cell yields the shortest-path distance.

## Complexity

- **Time:** `O(m * n)` - each cell is expanded once with four outgoing edges, each causing at most one push.
- **Space:** `O(m * n)` for the visited set and the deque.

## Edge cases

- A `1 x 1` grid: the start is the target, so it returns 0.
- Arrows pointing outside the grid are simply out-of-bounds neighbors and are skipped.
- Cycles of arrows are harmless - visited prevents re-expansion, and the deque still finds the exit cost.
- Already-valid paths return 0.
- A cell may be enqueued several times before it is visited; only the cheapest pop is used.
