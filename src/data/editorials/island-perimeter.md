The grid holds exactly one connected island of land cells; each land cell is a unit square, and the perimeter is the total length of the island's boundary. Rows and columns are at most 100.

The naive trap is a flood fill that counts edges as it looks at neighbors: if both endpoints count their shared edge you get double the internal edges, and if the walk only counts edges to water you can forget that cells on the grid's border have no water cell stored next to them - the outside must be treated as water. Lakes are ruled out by the statement, but a correct edge count should not depend on that.

## The key observation

Count edges from the land's point of view. Every land cell starts with 4 boundary edges. Whenever two land cells share an edge, that edge was counted twice - once by each cell - but it contributes nothing to the perimeter, so subtract 2. Looking only right and down from each cell visits every shared edge exactly once, which avoids double subtraction.

## Approach

```text
ans = 0
for each cell (i, j):
    if grid[i][j] == 1:
        ans += 4
        if i + 1 < rows and grid[i + 1][j] == 1: ans -= 2
        if j + 1 < cols and grid[i][j + 1] == 1: ans -= 2
return ans
```

This is exactly the reference: one scan with two neighbor checks.

After the scan, each land cell has contributed 4 minus 2 for each shared edge with a land neighbor, and every shared edge is examined exactly once - from its top or left cell. An edge of a land cell is either shared with another land cell (net contribution 0) or borders water or the outside (contribution 1). The sum is therefore exactly the number of unit edges separating land from non-land, which is the perimeter. The grid border needs no special handling: a missing neighbor is simply not subtracted.

## Complexity

- **Time:** `O(rows * cols)` - one pass with constant work per cell.
- **Space:** `O(1)` beyond the input grid.

## Edge cases

- `[[1]]`: 4.
- `[[1, 0]]`: 4 - a lone cell always has four exposed edges.
- A full `m x n` rectangle of land: `2m + 2n`.
- A single row of `k` land cells: `2k + 2`.
- Concave shapes: the neighbor subtraction handles the notches.
- No land: returns 0 (the constraints exclude it, but the scan is safe).
