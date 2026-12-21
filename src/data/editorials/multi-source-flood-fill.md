Every source cell starts colored and spreads its color to adjacent uncolored cells in the four directions, all spreads happening simultaneously; when multiple colors reach the same uncolored cell in the same step, the cell takes the maximum color. The grid holds up to `10^5` cells and the source list can be that long too, so the trap is running a separate BFS per source - quadratic in the number of sources - or letting a later color overwrite an earlier one: colored cells never change.

## The key observation

Simultaneous unit-speed spreading is exactly a multi-source BFS: round `t` colors precisely the cells at distance `t` from the nearest source. Within a round, every frontier cell proposes its color to each uncolored neighbor, and proposals for the same cell are resolved by taking the maximum. A cell is finalized the first time it is proposed and never revisited.

## Approach

Initialize the grid with the source colors and use the sources as the first frontier. Each round, scan the frontier; for every in-bounds neighbor that is still uncolored (`ans[x][y] == 0`), record `max(recorded, color)` in a per-round map keyed by the cell. Then clear the frontier, commit every proposed cell - write its color into the grid and enqueue it - and repeat until the frontier empties. The `ans[x][y] != 0` guard both enforces "spread to uncolored cells" and dedupes proposals across rounds.

```text
ans = n x m grid of 0
q = sources
for (r, c, color) in q: ans[r][c] = color
while q not empty:
    vis = empty map
    for (r, c, color) in q:
        for (x, y) in the 4 neighbors of (r, c):
            if in bounds and ans[x][y] == 0:
                vis[(x, y)] = max(vis.get((x, y), 0), color)
    q = []
    for (x, y), color in vis:
        ans[x][y] = color
        q.append((x, y, color))
return ans
```

Correctness: each cell is colored in the first round it is proposed, so its color is the maximum over all sources at its BFS distance. Any source at distance `d` has a neighbor one step closer on a shortest path; that neighbor sits at distance `d - 1` from the source - it cannot be closer, or the source would be within `d - 1` of the cell - so it is colored by round `d - 1` with a color at least the source's, since the source is one of the candidates for that neighbor. It therefore proposes a color at least the source's in round `d`. The per-round map resolves same-step ties by maximum, and the colored-check prevents farther, later arrivals from overwriting a finalized cell.

## Complexity

- **Time:** `O(n * m)` - each cell is proposed, committed, and expanded at most once, with four neighbors each.
- **Space:** `O(n * m)` for the grid and the queue.

## Edge cases

- Sources cover every cell: the frontier expands into nothing and the grid is the sources.
- `1 x m` or `n x 1` grids: spreading is one-dimensional.
- Adjacent sources of different colors: the already-colored cell keeps its color; ties at equal distance resolve by maximum.
- Color `0` is the uncolored sentinel; source colors are at least `1`, so the `max` against a default of `0` is safe.
