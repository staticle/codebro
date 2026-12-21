Given a grid of colors and a starting cell, we must recolor the border of the connected component containing that cell. A component is a maximal 4-connected region of equal color, and its border consists of cells that touch the grid edge or a cell of a different color. With the grid at most $50 \times 50$, the reference simply explores the component once with DFS; the trap is that "border" is a property of each cell's four neighbors, so recoloring every component cell - or deciding borderhood before exploring - gives the wrong picture.

## Approach

Run a DFS from `(row, col)` carrying the original component color `c` (read before any recoloring), with a visited matrix:

1. Mark the current cell visited.
2. For each of the four neighbors: if the neighbor is outside the grid, recolor the current cell; if it is unvisited and has color `c`, recurse into it; if it is unvisited and has another color, recolor the current cell.
3. Return the mutated grid.

```text
dfs(i, j, c):
    vis[i][j] = true
    for each 4-neighbor (x, y):
        if (x, y) is outside the grid:
            grid[i][j] = color
        else if not vis[x][y]:
            if grid[x][y] == c: dfs(x, y, c)
            else: grid[i][j] = color

dfs(row, col, grid[row][col])
return grid
```

The DFS visits exactly the component: it recurses only into unvisited 4-neighbors colored `c`, and every cell of the component is reachable from the start by such steps. A visited cell gets recolored exactly when it has a neighbor outside the grid or of a different color - which is precisely the border definition - while an interior cell, whose four neighbors are all inside the component, is left alone. One subtlety is that cells are recolored during the traversal, but comparisons use the `c` parameter and the unvisited check, and only visited cells are ever recolored, so an unvisited neighbor is always compared by its original color. This is why recoloring early is safe.

## Complexity

- **Time:** $O(m \cdot n)$ - each cell is visited once and checks four neighbors.
- **Space:** $O(m \cdot n)$ for the visited matrix, plus recursion depth up to the component size.

## Edge cases

- The whole grid is one component: only the outer ring is recolored, the interior keeps its color.
- A $1 \times 1$ grid: the only cell touches the boundary and is recolored.
- `color` equals the component's color: nothing visibly changes.
- The component touches the grid edge: those cells are border by the out-of-bounds rule.
- A different-colored hole inside the component: the cells around it are border.
- A single row: every cell of the row has an out-of-bounds neighbor above or below, so the whole component is recolored.
