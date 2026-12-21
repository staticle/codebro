`grid[i][j]` is the height of a tower of unit cubes on cell `(i, j)` of an `n x n` board, and we want the total area of the shadows on the three coordinate planes. The naive trap is thinking in cubes - enumerating every cube or every layer - when a projection only records how high a line of sight is blocked. Each of the three projections collapses to a count or a maximum.

## The key observation

Looking straight down, a tower of any height casts exactly one unit square, so the top projection counts cells with `grid[i][j] > 0`. Looking along one horizontal axis, each row collapses to its tallest tower, so that silhouette's area is the sum of row maxima. Along the other axis, each column collapses the same way, giving the sum of column maxima.

## Approach

- `xy` is the number of cells with value greater than 0.
- `yz` is the sum over rows of the row maximum.
- `zx` is the sum over columns of the column maximum - the reference transposes with `zip(*grid)` in Python and indexes `grid[r][c]` in TypeScript and Rust.
- Return `xy + yz + zx`.

```text
xy = yz = zx = 0
for i in 0..n-1:
    rowMax = 0
    for j in 0..n-1:
        if grid[i][j] > 0: xy += 1
        rowMax = max(rowMax, grid[i][j])
    yz += rowMax
for j in 0..n-1:
    colMax = 0
    for i in 0..n-1:
        colMax = max(colMax, grid[i][j])
    zx += colMax
return xy + yz + zx
```

The top projection is the set of cells `(i, j)` containing at least one cube - exactly the cells with a positive value - and each contributes one unit square. For a side projection, cubes at different heights in the same row project onto the same square, so the silhouette height at a row is its maximum tower; summing maxima counts each visible unit square once. The other side projection is the same argument over columns. The three shadows lie in different planes, so their areas add.

## Complexity

- **Time:** `O(n^2)` - every cell is visited a constant number of times.
- **Space:** `O(1)` beyond the grid (the transpose variant allocates `O(n^2)`).

## Edge cases

- All zeros: every projection is empty, answer 0.
- `[[2]]`: 1 + 2 + 2 = 5.
- `[[1, 0], [0, 2]]`: 2 + (1 + 2) + (1 + 2) = 8.
- A row of zeros contributes 0 to its row maximum.
- Tall towers do not change the top projection; height only matters for the side views.
