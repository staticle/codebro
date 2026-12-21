The maze is an `m x n` grid where `.` is an empty cell and `+` is a wall. From `entrance` you may step up, down, left or right, and an exit is an empty cell on the border of the maze - but the entrance itself does not count, even when it lies on the border. Return the number of steps in a shortest path to the nearest exit, or `-1`. With at most 100 x 100 cells the trap is not performance but search order: a DFS finds some exit, not the nearest one, and a search that tests "is border" on the starting cell would immediately return 0 for an entrance on the edge.

## The key observation

Every move costs exactly one step, so the maze is an unweighted graph and BFS visits cells in non-decreasing distance from the entrance. The first border cell discovered by BFS is therefore at the minimum possible distance, and no later discovery can beat it. Excluding the entrance is handled structurally: mark it as visited before the search and only test the border condition on newly discovered neighbors.

## Approach

- Overwrite the entrance with `+`, so it is never revisited and never mistaken for an exit.
- Put the entrance in a queue and expand the search level by level; `ans` is the distance of the level about to be expanded (start at 0 and increment before each level).
- For each cell of the current level, inspect its four neighbors. Keep only in-bounds cells that are still `.`.
- If such a neighbor is on the border (`x == 0`, `x == m - 1`, `y == 0` or `y == n - 1`), return `ans` immediately.
- Otherwise mark it `+` and enqueue it for the next level.
- If the queue empties, nothing was reachable: return `-1`.

```text
q = [entrance]
maze[entrance] = '+'
ans = 0
while q not empty:
    ans += 1
    for each cell (i, j) of the current level:
        for each neighbor (x, y):
            if in bounds and maze[x][y] == '.':
                if x is 0 or m-1, or y is 0 or n-1:
                    return ans
                maze[x][y] = '+'
                q.push((x, y))
return -1
```

The invariant is that when a level is expanded, the queue holds exactly the cells at distance `ans` and every cell at smaller distance has already been visited. A shortest path to any exit ends at the first border cell on it, so returning on discovery returns the minimum. Marking at enqueue time (not dequeue) keeps each cell in the queue at most once. If BFS drains the queue, it has explored the whole reachable component, so no exit exists and `-1` is exact.

## Complexity

- **Time:** `O(m n)` - every cell is enqueued once and its four edges are checked once.
- **Space:** `O(m n)` for the queue in the worst case; the maze itself is reused as the visited set.

## Edge cases

- Entrance on the border: it is not an exit; the search must find a different border cell.
- `1 x 1` maze: no exit can exist, answer `-1`.
- No empty border cell besides the entrance: `-1`.
- Exits hidden behind walls: `-1`.
- A neighbor that is a wall is skipped before the border test, so walls on the border never count.
- Example 3 (`[[".", "+"]]`, entrance `[0, 0]`): the only other cell is a wall, so `-1`.
