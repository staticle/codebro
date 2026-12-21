The grid encodes walls (`0`), empty cells (`1`) and items (values `> 1`). From `start`, rank every reachable item whose price is in `[low, high]` by shortest distance, then price, then row, then column, and return the best `k` (or all of them). The traps: paths may pass through item cells as well as empty ones, ranking is a four-level comparison that must be applied exactly, and items must be reachable - a cheap item behind a wall does not count.

## Approach

All moves cost one step, so BFS from `start` gives shortest distances - no Dijkstra or priority queue is needed. The reference runs a layer-by-layer BFS, incrementing `step` per layer, and records a candidate tuple `(step, price, row, col)` whenever a discovered cell's value is inside the price range. The start cell is handled before the loop with distance `0`.

Visited cells are marked by writing `0` into the grid when they are enqueued, which turns them into walls for the `grid[nx][ny] > 0` test: both empty cells and item cells are passable, each exactly once. After the BFS, sorting the tuples lexicographically and taking the first `k` gives the answer, projecting away distance and price.

```text
q = [start]
candidates = []
if low <= grid[start] <= high: candidates.append((0, grid[start], start.row, start.col))
grid[start] = 0
step = 0
while q not empty:
    step += 1
    for each cell (x, y) in the current layer:
        for each neighbor (nx, ny) with grid[nx][ny] > 0:
            if low <= grid[nx][ny] <= high:
                candidates.append((step, grid[nx][ny], nx, ny))
            grid[nx][ny] = 0
            q.append((nx, ny))
sort candidates
return [[row, col] for (step, price, row, col) in candidates[:k]]
```

The invariant is that when a cell is enqueued, `step` equals its shortest distance from `start`: BFS enqueues cells in nondecreasing distance, and a cell is enqueued the first time any path reaches it, which is therefore shortest. Every reachable cell is enqueued exactly once (marked immediately), so the candidate list contains exactly the reachable in-range items, each once. Tuple ordering compares distance first, then price, then row, then column - precisely the ranking - so the sorted prefix of length `k` is the requested list.

## Complexity

- **Time:** `O(mn log(mn))` - BFS is `O(mn)` and the sort dominates with up to `mn` candidates.
- **Space:** `O(mn)` for the queue and candidate list.

## Edge cases

- The start cell itself may be an in-range item: distance `0`, added before the loop.
- The start cell may be out of range or an empty cell: nothing is added for it.
- Fewer than `k` reachable items: the whole sorted list is returned.
- Walls can make in-range items unreachable; they never enter the candidates.
- Equal distances are broken by price, then row, then column, exactly as the tuple sort does.
- The grid doubles as the visited set, so no separate matrix is needed.
