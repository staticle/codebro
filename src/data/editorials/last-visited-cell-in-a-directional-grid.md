A grid of arrows, a walker starting at `(0, 0)`, moving cell by cell, stopping when the next move would leave the grid or land on an already visited cell. With up to $10^5$ cells, the trap is simulating without remembering where you have been - on a cycle (the first example loops back toward the start) the walk would never end - or allocating more than linear state.

## Approach

Simulate directly, marking cells as visited. At each step, remember the current cell, mark it, apply its arrow, and continue only if the new position is inside the grid and unvisited; otherwise return the remembered cell. The walk is deterministic, so the simulation is exactly the process described.

```text
r = c = 0
visited = m x n false
while true:
    cur = (r, c)
    visited[r][c] = true
    apply grid[r][c] to (r, c)     # L: c-1, R: c+1, U: r-1, D: r+1
    if 0 <= r < m and 0 <= c < n and not visited[r][c]:
        continue
    return cur
```

The invariant is that at the top of each iteration `(r, c)` is the last visited cell and `visited` is exactly the set of cells visited so far. The loop advances only when the move is legal, so every marked cell was actually reached; it stops at the first illegal move, returning the last legal cell. Because each iteration marks a previously unmarked cell, the loop runs at most `m * n` times - the visited array is what both guarantees termination and keeps the bound linear.

## Complexity

- **Time:** $O(m \cdot n)$ - each cell is entered at most once.
- **Space:** $O(m \cdot n)$ for the visited matrix.

## Edge cases

- 1x1 grid: returns `[0, 0]` immediately, whatever the arrow.
- A self-loop (`U` at the top row) stops after the first step.
- Cycles: the revisit check ends the walk at the cell before re-entering.
- A long snake path: the answer is the final cell of the path.
- A move off the grid is rejected, never wrapped.
