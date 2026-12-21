Given an `m x n` grid of `0` (empty) and `1` (removable obstacle), move in four directions and remove obstacles you step on; return the minimum removals to get from `(0, 0)` to `(m - 1, n - 1)`. The grid has at most `10^5` cells. The naive trap is a plain BFS: it optimizes the number of moves, not removals, and happily returns a short path through many obstacles. Trying every subset of obstacles to remove is exponential, and a heap-based Dijkstra works but is more machinery than the weights require.

## The key observation

Every move has weight `0` (entering an empty cell) or `1` (entering an obstacle), so this is shortest path with only two edge weights. A deque can serve as the priority queue: push weight-`0` relaxations to the front and weight-`1` relaxations to the back. The deque then always holds nodes in non-decreasing distance, so the first time the target is popped, its cost is final.

## Approach

- Start a deque with `(0, 0, 0)` - row, column, removals so far.
- Pop from the front. If it is the target, return its cost.
- Skip it if already visited; otherwise mark it visited.
- For each of the four neighbors inside the grid: if the neighbor is empty, push `(x, y, k)` to the front; if it is an obstacle, push `(x, y, k + 1)` to the back.
- Repeat until the target is popped.

```text
q = deque([(0, 0, 0)])
vis = empty set
while true:
    i, j, k = q.popleft()
    if i == m-1 and j == n-1:
        return k
    if (i, j) in vis:
        continue
    vis.add((i, j))
    for each neighbor (x, y) of (i, j) in bounds:
        if grid[x][y] == 0:
            q.push_front((x, y, k))
        else:
            q.push_back((x, y, k + 1))
```

The deque invariant is that costs never decrease from front to back: a front push reuses the popped cost and a back push is at most one larger than anything currently inside, so the structure behaves like a two-bucket priority queue. When a cell is popped for the first time, no cheaper entry for it can exist - any path reaching it later would have to pass through nodes of equal or greater cost. The cost is exactly the number of obstacles entered along the path, and paths may only enter obstacles by paying for them, so the first pop of the target yields the minimum removals. Marking visited on pop rather than push is safe because duplicates are simply discarded after the cheapest copy has already been processed.

## Complexity

- **Time:** `O(m n)` - every cell is expanded once, and each expansion inspects four neighbors.
- **Space:** `O(m n)` for the deque and the visited set.

## Edge cases

- Target reachable through empty cells only: cost `0`, returned as soon as the path is popped.
- Every cell except the corners an obstacle: the answer is the length of the shortest path minus one (each step costs `1`).
- One row or one column: neighbor bounds handle it without special cases.
- The start is always empty and is never charged to itself.
- Multiple entries for the same cell in the deque: the visited check on pop discards all but the cheapest.
- A `1 x 2` grid: the single move enters the target, which is guaranteed empty, so the answer is `0`.
