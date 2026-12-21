In a 2D height map, water sits above a cell up to the level of the lowest wall on every path from that cell to the outside boundary. The 1D two-pointer trick does not generalize directly; the naive trap is repeated flood fills or summing local dips, which misses that a cell's water level is set by its best escape route, not by its immediate neighbors. This is a shortest-path problem where the path cost is the maximum height along the path.

## The key observation

The water level at a cell is the minimum over all paths to the boundary of the maximum height on the path - a minimax path. Boundary cells have level equal to their own height. That is exactly the distance definition Dijkstra's algorithm computes if we replace addition with `max`.

## Approach

1. Mark every boundary cell visited and push `(height, i, j)` into a min-heap. The boundary is the initial frontier, already at its final level.
2. Pop the cell with the smallest level `h`; that level is final.
3. For each unvisited in-bounds neighbor, its level is `max(h, height[neighbor])`: water must be at least the current wall and at least the cell's own floor. Add `level - height[neighbor]` to the answer, mark it visited, and push `(level, x, y)`.

```text
heap = all boundary cells (height, i, j); visited = boundary
ans = 0
while heap not empty:
    h, i, j = pop min
    for each neighbor (x, y) in bounds and unvisited:
        level = max(h, height[x][y])
        ans += level - height[x][y]
        visited[x][y] = true
        push (level, x, y)
return ans
```

The heap holds frontier cells keyed by the smallest level over all paths to the boundary seen so far, and popped cells have their final level. When the minimum key `h` is popped, any other path from that cell to the boundary must leave the processed region through some frontier cell with key at least `h`, so no path can lower the level below `h`. For a neighbor, the best path through this cell has level `max(h, its height)`, exactly the key pushed. Each cell is therefore assigned its minimax level, and `level - height` is exactly the water it traps; boundary cells trap none. This is Dijkstra's correctness argument with addition replaced by `max`.

## Complexity

- **Time:** `O(mn log(mn))` - each cell enters the heap once, each heap operation is `O(log(mn))`, and each cell has four neighbors.
- **Space:** `O(mn)` for the visited grid and the heap.

## Edge cases

- Fewer than 3 rows or columns: every cell is a boundary cell, no neighbor is ever unvisited, answer 0.
- Flat map: every level equals the height, answer 0.
- A deep interior basin: filled exactly to the lowest surrounding wall.
- Equal heights: the strict unvisited check prevents double counting.
- Height sum fits easily in a 32-bit integer: at most `4 * 10^4` cells of `2 * 10^4`.
