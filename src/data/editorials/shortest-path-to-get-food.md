You start at the single `'*'` cell of a grid and want the fewest steps to any food `'#'`, where `'O'` is free space and `'X'` is an obstacle. The naive trap is a DFS that tracks a global best: it enumerates exponentially many paths and only finds the shortest by accident. A BFS that forgets to mark cells visited is similarly wasteful, and treating food as ordinary walkable space can make the search wander past the goal.

## The key observation

The grid is an unweighted graph, so breadth-first search from the start visits cells in non-decreasing distance. The first food cell reached is therefore at the shortest distance, and no distance bookkeeping beyond the BFS level is required.

## Approach

- Scan the grid for `'*'` and push it into a queue.
- Process the queue one level at a time, incrementing a step counter before each level.
- For each cell popped, examine its four neighbors:
- If a neighbor is `'#'`, return the current step counter - it is the first food found, hence the closest.
- If a neighbor is `'O'`, overwrite it with `'X'` (marking it visited in place) and enqueue it.
- Walls, obstacles and out-of-bounds cells are skipped.
- If the queue empties, return `-1`.

```text
find (i, j) where grid[i][j] == '*'
q = [(i, j)]
ans = 0
while q not empty:
    ans += 1
    for each cell (i, j) in the current level:
        for (x, y) in neighbors of (i, j):
            if out of bounds: continue
            if grid[x][y] == '#': return ans
            if grid[x][y] == 'O':
                grid[x][y] = 'X'
                q.push((x, y))
return -1
```

BFS explores in layers: all cells at distance 1 are processed before distance 2, and so on, because each level's cells are enqueued behind the previous level. Marking a free cell `'X'` when it is enqueued ensures each cell enters the queue at most once, so the first time any cell is reached it is via a shortest path. Consequently the first food neighbor discovered is at the minimum possible distance, and if the queue drains without discovering one, no food is reachable. Obstacles and the start cell are never re-enqueued, and food is returned before being expanded, so the search stops at the goal.

## Complexity

- **Time:** $O(m n)$ - every cell is enqueued at most once and has four neighbors inspected.
- **Space:** $O(m n)$ for the queue in the worst case; the grid itself is reused as the visited set.

## Edge cases

- Food adjacent to the start: returns 1.
- No food reachable: returns -1.
- Multiple food cells: the first one found by BFS is the closest.
- Start enclosed by obstacles: the queue empties, -1.
- Food is never expanded, so paths through it are not considered - correct, since reaching it ends the search.
- One row or one column: bounds checks handle it with no special case.
