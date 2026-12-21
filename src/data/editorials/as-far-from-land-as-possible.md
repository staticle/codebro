Given an $n \times n$ binary grid, find the water cell whose Manhattan distance to the nearest land cell is largest and return that distance; return `-1` when the grid has no land or no water. The naive traps are running a BFS from every water cell, or comparing every water cell with every land cell - both far too slow at $n = 100$.

## Approach

- This is a multi-source BFS: distances to the nearest land are exactly the BFS layers starting from all land cells at once.
- Seed the queue with every land cell; if the queue is empty or holds all $n^2$ cells, return `-1` immediately.
- Process the queue one layer at a time. For each cell, look at its four neighbours; every in-bounds water cell not yet visited is marked as land (reusing the grid) and enqueued for the next layer.
- Count layers with `ans` starting at `-1` and incrementing after each layer; once the queue drains, `ans` is the maximum distance.

```text
q = all (i, j) with grid[i][j] == 1
if q is empty or q has n*n cells: return -1
ans = -1
while q not empty:
    for each cell in the current layer:
        (i, j) = q.pop()
        for (x, y) in 4 neighbours:
            if in bounds and grid[x][y] == 0:
                grid[x][y] = 1
                q.push((x, y))
    ans += 1
return ans
```

In an unweighted grid, BFS first reaches a cell at its shortest path length from the nearest source, which is the Manhattan distance to the nearest land. Marking a cell when it is enqueued (not when popped) ensures it belongs to exactly one layer. After all layers, the counter is therefore the largest nearest-land distance among water cells. If there is no water nothing is ever enqueued and the distance set is empty; if there is no land the queue starts empty - both are exactly the cases where the answer is `-1`, and both are handled up front. Every remaining cell is reached, so the last layer really attains the maximum.

## Complexity

- **Time:** $O(n^2)$ - every cell enters the queue at most once and has four neighbours checked.
- **Space:** $O(n^2)$ for the queue in the worst case; the grid is reused in place instead of a separate visited array.

## Edge cases

- All land: $n^2$ cells are seeded, so return `-1`.
- All water: the queue is empty, return `-1`.
- $n = 1$: the single cell is either land or water, so the answer is always `-1`.
- A single land cell in a corner: the opposite corner is at distance $2(n-1)$.
- Land along one side only: distances grow linearly away from it.
