We need an empty cell whose total shortest-path distance to every building is minimal, moving only up, down, left and right and never through buildings or obstacles. A single BFS from a candidate only helps one candidate; the useful inversion is to run BFS from each building and accumulate distances per cell. The grid is at most `50 x 50`, so `B` BFS runs cost `O(B * m * n)`, which is fine.

## Approach

Count the buildings and prepare two `m x n` grids: `cnt` (how many buildings reached this cell) and `dist` (sum of shortest distances).

For each building, run a BFS over empty cells only (`grid == 0`), with a fresh visited set:

- Start with the building in the queue at distance `0`.
- Expand one layer at a time, incrementing `d` before processing the layer.
- For each neighbor inside the grid that is empty and unvisited: mark it visited, increment `cnt`, add `d` to `dist`, and enqueue it.

After all buildings are processed, scan every empty cell and keep the minimum `dist` among cells with `cnt == total`. If no cell qualifies, return `-1`.

```text
total = number of buildings
cnt, dist = zero grids
for each building (i, j):
    q = [(i, j)]; vis = { }
    d = 0
    while q not empty:
        d += 1
        for each cell in the current layer:
            for each neighbor (x, y) inside the grid, grid[x][y] == 0, not visited:
                vis.add(x, y); cnt[x][y] += 1; dist[x][y] += d; q.push(x, y)

ans = min(dist[x][y]) over empty cells with cnt[x][y] == total
return ans or -1
```

BFS on an unweighted grid visits cells in nondecreasing distance, so the `d` recorded for a cell is its shortest distance from this building - no other path can be shorter. Summing over buildings gives the total travel distance for that candidate. A cell is a valid meeting point only if every building can reach it, which is exactly `cnt == total`; unreachable cells have fewer counts and are discarded. Taking the minimum over valid cells yields the requested shortest total. Obstacles and other buildings are never enqueued, so they cannot be used as intermediate cells.

## Complexity

- **Time:** `O(B m n)` - each BFS visits each cell at most once, where `B` is the number of buildings.
- **Space:** `O(m n)` for the distance grids, visited set and queue (the visited set is per BFS).

## Edge cases

- One building only, `[[1, 0]]`: the adjacent empty cell is at distance `1`.
- No empty cell, `[[1]]`: no candidate, returns `-1`.
- A building walled off by obstacles: no empty cell can be reached from all buildings, returns `-1`.
- Several buildings adjacent to the same empty cell: counts and distances accumulate correctly.
- Empty cells unreachable from one building: filtered out by the count check.
- Buildings themselves are never candidates, even if their distance would be zero.
- A tie between candidates: the minimum is returned, and the problem asks only for the value.
