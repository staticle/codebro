Assign a non-negative height to every cell so water cells are 0, neighbouring cells differ by at most 1, and the maximum height is as large as possible. Grids reach $1000 \times 1000$, so trying heights or repeatedly relaxing cells is too slow. The trap is raising cells greedily without knowing the ceiling: a cell's height is capped by how far it is from the nearest water, and that cap can be achieved everywhere at once.

## The key observation

Walking from any cell to its nearest water cell, each step changes the height by at most 1 and water is 0, so $h(cell) \le dist(cell, \text{nearest water})$. The distance function itself satisfies both constraints - water cells are 0, and neighbouring distances differ by at most 1 - so it is a valid assignment that meets the cap everywhere. It therefore maximizes the maximum; in fact it is the pointwise maximum of all valid assignments. Computing it is a multi-source BFS.

## Approach

1. Create the answer matrix filled with `-1` and a queue.
2. Enqueue every water cell with height 0.
3. Pop a cell and inspect its four orthogonal neighbours.
4. For each in-bounds neighbour still marked `-1`, set its height to the current cell's height plus 1 and enqueue it.
5. When the queue empties, every cell has its distance to the nearest water; return the matrix.

```text
ans = [-1] * (m x n)
q = empty queue
for i, j where isWater[i][j] == 1:
    ans[i][j] = 0
    q.push((i, j))
while q not empty:
    (i, j) = q.pop()
    for (di, dj) in [(-1,0), (1,0), (0,-1), (0,1)]:
        x, y = i + di, j + dj
        if 0 <= x < m and 0 <= y < n and ans[x][y] == -1:
            ans[x][y] = ans[i][j] + 1
            q.push((x, y))
return ans
```

BFS on an unweighted grid from all sources simultaneously visits cells in nondecreasing shortest-distance order, and the first visit to a cell is exactly its distance to the nearest water. The result is admissible: every non-water cell took its value from an adjacent cell one smaller, so adjacent differences are at most 1, and water is 0. Since every valid assignment is bounded above by this distance matrix pointwise, no assignment can have a larger maximum - which is exactly what the problem asks to maximize.

## Complexity

- **Time:** $O(mn)$ - each cell is enqueued once and checks four neighbours.
- **Space:** $O(mn)$ for the result and the queue.

## Edge cases

- All cells water: everything is 0.
- One water cell: heights are Manhattan distances.
- A single row or column: the bounds checks still work, neighbours simply fall outside.
- $1 \times 1$: the cell must be water (at least one water cell is guaranteed), so `[[0]]`.
- Multiple water sources: the nearest one wins; no tie-breaking is needed.
- The `-1` sentinel must not collide with valid heights, which are non-negative.
