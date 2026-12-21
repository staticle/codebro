A virus spreads one cell per night through an `m x n` binary grid, and each day you may fully wall off exactly one infected region - the one that would infect the most distinct uninfected cells next night. Every other region spreads. A wall sits on the boundary between two adjacent cells, so isolating a region costs one wall per infected/uninfected edge, not one per threatened cell. The grid is at most 50 x 50. The naive traps are choosing the region with the most cells instead of the most threatened cells, counting each threatened cell once as a wall (a cell touching a region twice needs two walls), and forgetting that a quarantined region must stop spreading and stop counting as infected.

## Approach

- Each round, DFS over cells with value 1 that are not yet visited to collect maximal 4-connected regions.
- While collecting a region, record its cells, `walls` (incremented on every edge to a 0 cell), and `danger` (the set of distinct neighboring 0 cells).
- If there are no regions, stop.
- Choose the region with the largest `danger` set; the statement guarantees no tie.
- Add its `walls` to the answer and mark its cells as -1: a quarantined cell is neither a future region nor uninfected space.
- For every other region, spread: each of its cells turns adjacent 0 cells into 1.

```text
ans = 0
loop:
    vis = false grid
    areas, walls, danger = [], [], []    # danger[i]: distinct 0 cells next to region i

    dfs(i, j):
        vis[i][j] = true
        areas[last].add((i, j))
        for (x, y) in 4-neighbors of (i, j), in bounds:
            if grid[x][y] == 1 and not vis[x][y]: dfs(x, y)
            else if grid[x][y] == 0:
                walls[last] += 1
                danger[last].add((x, y))

    for each (i, j) with grid[i][j] == 1 and not vis[i][j]:
        start a new region; dfs(i, j)

    if no regions: break
    r = region maximizing len(danger[r])
    ans += walls[r]
    for each region t:
        if t == r:
            for each cell in areas[t]: grid[cell] = -1
        else:
            for each cell in areas[t]:
                for each 0 neighbor: grid[neighbor] = 1
return ans
```

At the start of a round, cells with value 1 are exactly the infected cells, so the DFS finds the maximal connected regions. The next night's spread from a region is precisely its set of distinct adjacent 0 cells, so picking the largest `danger` implements the stated rule, and the edges to those cells are exactly the walls needed to isolate the region. Marking -1 removes it permanently from the process, while spreading all other regions one step reproduces the night. Each round is one day of the simulation, and the loop stops when nothing is infected, so the accumulated sum is the total number of walls used.

## Complexity

- **Time:** `O((mn)^2)` worst case - a round costs `O(mn)` and quarantines at least one region, so there are at most `O(mn)` rounds.
- **Space:** `O(mn)` for the visited grid and the per-region cell, wall and danger structures.

## Edge cases

- Fully infected grid: one region with no uninfected neighbors - 0 walls, and the process ends with answer 0.
- A single region: its boundary edge count is the answer.
- An enclosed region with no free neighbors: contributes 0 walls but is still removed.
- A free cell touching one region on two sides: counted twice in `walls`, once in `danger`.
- `[[1,1,1],[1,0,1],[1,1,1]]`: the center is the only threatened cell, yet it has four infected neighbors, so the answer is 4.
- Quarantined cells never become infected again; the -1 marker guarantees it.
