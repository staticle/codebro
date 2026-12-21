A ball in a grid rolls in one direction until it hits a wall; only then may it choose a new direction. Given start and destination, decide whether the ball can stop exactly at the destination. The trap is treating every empty cell as a normal BFS state and changing direction mid-roll: that would report true whenever the ball merely passes through the destination, which is not allowed. The borders are walls, and the grid is at most 100x100.

## Approach

DFS over stopping cells.

- A state is a cell where the ball is stopped. Mark it visited.
- From a stopped cell, try each of the four directions: keep moving while the next cell is inside the grid and empty, and stop at the last empty cell.
- Recurse from that stopping cell.
- The answer is whether the destination cell was visited.

```text
visited = m x n false

dfs(i, j):
    if visited[i][j]: return
    visited[i][j] = true
    if (i, j) == destination: return
    for (di, dj) in [(0,-1), (0,1), (1,0), (-1,0)]:
        x, y = i, j
        while in bounds (x+di, y+dj) and maze[x+di][y+dj] == 0:
            x += di
            y += dj
        dfs(x, y)

dfs(start)
return visited[destination]
```

The visited cells are exactly the stopping positions reachable from the start. Soundness: the start is a stopping position, and each recursive call happens after a legal roll from a reachable stop, so its cell is reachable too. Completeness: from every reachable stop the algorithm tries all four directions, and rolling is deterministic, so every possible next stop is visited; by induction every reachable stop is marked. A cell passed through during a roll is never marked, matching the rule that the ball cannot stop there. Therefore `visited[destination]` is true exactly when the ball can come to rest at the destination. The early return at the destination only stops further exploration; the cell is already marked.

## Complexity

- **Time:** `O(m n (m+n))` - each of the `m*n` cells is expanded once, and each expansion rolls in four directions for at most `O(m+n)` steps.
- **Space:** `O(m n)` - the visited grid, plus recursion depth up to the number of cells.

## Edge cases

- Destination that can only be rolled through: `false` (example 2).
- Start already at the destination: `true`, though the constraints exclude it.
- A direction blocked immediately: the roll covers zero cells and the recursive call hits the visited guard.
- Narrow corridors where the ball can only stop at the ends.
- Unreachable pockets of empty cells.
- A destination in a corner or against a wall.
