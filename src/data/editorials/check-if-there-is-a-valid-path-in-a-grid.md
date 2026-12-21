An `m x n` grid where each cell is a street connecting specific sides: 1 left-right, 2 up-down, 3 left-down, 4 right-down, 5 left-up, 6 right-up. Starting at `(0, 0)`, can you reach `(m-1, n-1)` following only streets?

The naive trap is BFS with a hand-written direction table per street - correct, but full of chances to pair the wrong sides. The reference instead answers a purely connectivity question with union-find.

## The key observation

Streets are undirected edges between neighboring cells, so a valid path exists exactly when the start and end cells are in the same connected component. Union-find computes components by unioning each pair of adjacent cells whose streets both open the shared edge.

## Approach

1. Create a parent array over the `m * n` cells.
2. For each cell, look at its street and union along the two sides it opens: 1 left and right; 2 up and down; 3 left and down; 4 right and down; 5 left and up; 6 right and up.
3. Each direction helper checks bounds and that the neighbor opens the opposite side: a left neighbor must be 1, 4, or 6 (right-opening); a right neighbor 1, 3, or 5 (left-opening); an upper neighbor 2, 3, or 4 (down-opening); a lower neighbor 2, 5, or 6 (up-opening).
4. Return `find(0) == find(m*n - 1)`.

```text
p = [0 .. m*n - 1]
for each cell (i, j):
    for each side opened by grid[i][j]:
        (ni, nj) = neighbor on that side
        if neighbor in bounds and grid[ni][nj] opens the opposite side:
            union(i*n + j, ni*n + nj)
return find(0) == find(m*n - 1)
```

A union happens exactly when both cells open the shared edge - each cell only asks about sides its own street has, and the helper verifies the neighbor's side - so the union-find forest is exactly the street graph. Start and end are connected in that graph iff a valid path exists: a walk can be shortened to a simple path, and connectivity is what remains, since the graph is undirected and direction never matters.

## Complexity

- **Time:** $O(mn \cdot \alpha(mn))$ - at most two unions per cell, near-constant amortized.
- **Space:** $O(mn)$ for the parent array.

## Edge cases

- `1 x 1` grid: start equals end, returns `true`.
- Start cell whose streets point nowhere: it stays alone unless it is also the end.
- Single row or column: bounds checks skip nonexistent neighbors.
- A cell reachable only by a winding route: connectivity covers it.
- End cell unreachable while other cells are connected: the final comparison is `false`.
