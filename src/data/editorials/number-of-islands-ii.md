Start with an `m x n` grid of water and process a stream of `addLand` positions, reporting the number of islands after each one. Islands are 4-connected groups of land. With up to `10^4` cells and `10^4` operations, recomputing components from scratch after every addition is `O(k mn)` and too slow. The naive trap is a BFS per operation; the structure to exploit is that adding one cell changes the component count locally, and only its four neighbors matter.

## Approach

Maintain a union-find over the `m * n` cells with union by size and path compression, a grid marking which cells are land, and a running island count.

For each position `(i, j)`:

- If the cell is already land (a duplicate operation), append the current count and continue.
- Otherwise mark it land and increment the count by one - the new cell starts as its own island.
- For each of the four neighbors that is inside the grid and is land, union the two cells. A successful union (they were in different components) means two islands just merged, so decrement the count.
- Append the count.

```text
count = 0
for (i, j) in positions:
    if grid[i][j] == 1: ans.append(count); continue
    grid[i][j] = 1
    count += 1
    for (x, y) in the four neighbors:
        if in bounds and grid[x][y] == 1 and union(i*n + j, x*n + y):
            count -= 1
    ans.append(count)
```

The invariant is that the union-find components are exactly the islands of the current land set, and `count` equals the number of components. Initially both are zero. Adding a cell creates one new component; each successful union merges two distinct components into one, and the decrement mirrors that exactly. Failed unions (already the same component) change nothing, which is why diagonal adjacency is correctly ignored - those cells are never unioned.

## Complexity

- **Time:** `O(k * alpha(mn))` for `k` operations - four finds/unions each, amortized near constant with union by size and path compression.
- **Space:** `O(mn)` for the parent array, sizes and grid.

## Edge cases

- A 1x1 grid: the only operation creates one island.
- Duplicate positions: the count is unchanged and repeated.
- Two neighbors already connected through another path: the second union fails and the count is not decremented twice.
- A cell bridging several islands at once: each successful union decrements once.
- Positions touching only diagonally remain separate islands.
