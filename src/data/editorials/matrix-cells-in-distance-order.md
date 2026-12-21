We need all `rows * cols` cells of a grid ordered by Manhattan distance from a center cell, with ties in any order. The grid is at most $100 \times 100$, so even the naive solution - generate every cell, compute its distance, sort - is fast enough. The reference does better and simpler: a breadth-first search from the center, whose layers are exactly the distance levels.

## Approach

Start a queue with the center and mark it visited. Then repeatedly drain the current queue layer:

1. For every cell in the layer, append it to the answer.
2. Enqueue each of its four in-grid, unvisited neighbors, marking them visited immediately.

```text
q = [center]
vis[center] = true
ans = []
while q is not empty:
    for each cell p in the current layer of q:
        ans.append(p)
        for each of the four neighbors nb of p:
            if nb is inside the grid and not vis[nb]:
                vis[nb] = true
                q.push(nb)
return ans
```

The visited mark is set when a cell is enqueued, not when it is dequeued, so a cell reachable from two cells of the same layer cannot be enqueued twice.

Correctness rests on two facts. First, in a grid with no obstacles, Manhattan distance equals the length of the shortest 4-directional path, so the distance of a cell is exactly its BFS layer. Second, BFS processes layers in order, so the answer is sorted by distance - and ties, all cells within one layer, may appear in any order, which the problem allows. Because the grid is connected, every cell is eventually enqueued, and each exactly once, so the answer contains all `rows * cols` coordinates.

## Complexity

- **Time:** $O(rows \cdot cols)$ - each cell is enqueued once and checks four neighbors.
- **Space:** $O(rows \cdot cols)$ for the queue, the visited grid and the answer.

## Edge cases

- A $1 \times 1$ grid: the answer is just the center.
- A single row or a single column: the BFS degenerates to a line walking away from the center.
- The center on a corner: distances run from $0$ to $(rows - 1) + (cols - 1)$.
- Non-square grids: row and column bounds are checked separately.
- Cells with equal distance: any relative order is accepted, and the layer order is one valid choice.
