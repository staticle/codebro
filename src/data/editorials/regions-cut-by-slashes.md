An `n x n` grid of unit squares contains `/`, `\` or a space in each cell, and these slashes cut the square into regions; return how many. The naive trap is flood-filling the character grid directly: a slash runs diagonally through a cell, so treating it as a wall between neighboring cells gets the geometry wrong - two cells can be connected through the half of a cell on one side of its slash while separated on the other. Tracing region boundaries by hand is also error-prone at corners. The robust approach subdivides each cell into four triangles and counts connected components with union-find.

## The key observation

Every cell can be split into four triangles by its two diagonals: top (0), right (1), bottom (2), left (3), all meeting at the center. A slash lies along one of those diagonals, so it separates exactly two pairs of triangles, and a blank joins all four. Across a shared cell border, the neighboring triangles are always in the same region. Then the number of regions is just the number of connected components of triangles.

## Approach

Number cell `(i, j)` as `k = i * n + j` and its triangles as `4k .. 4k+3`. Start with `4n²` components and union:

- Across borders: if `i < n - 1`, union bottom `4k+2` with top `4(k+n)` of the cell below; if `j < n - 1`, union right `4k+1` with left `4(k+1)+3` of the cell to the right.
- For `/`: union top with left (`0`-`3`) and right with bottom (`1`-`2`).
- For `\`: union top with right (`0`-`1`) and bottom with left (`2`-`3`).
- For a space: union top-right, right-bottom, bottom-left, joining all four.

Each successful union merges two components, so decrement the counter; the final counter is the answer.

```text
count = 4 * n * n
parent = identity over 4 * n * n
for each cell k = i * n + j:
    if i < n - 1: union(4k + 2, 4(k + n) + 0)
    if j < n - 1: union(4k + 1, 4(k + 1) + 3)
    if grid[i][j] == '/': union(4k, 4k + 3); union(4k + 1, 4k + 2)
    elif grid[i][j] == '\\': union(4k, 4k + 1); union(4k + 2, 4k + 3)
    else:
        union(4k, 4k + 1); union(4k + 1, 4k + 2); union(4k + 2, 4k + 3)
return count
```

## Correctness

The four triangles of a cell cover it exactly, and a `/` runs from the bottom-left to the top-right corner, separating top plus left from bottom plus right - exactly the pairs left un-unioned. Likewise `\` separates top plus right from bottom plus left. Unions across cell borders join triangles that share an edge with no wall between them. So two triangles are in the same union-find component exactly when one can walk between them without crossing a slash, and components correspond one-to-one with regions of the square. Starting from `4n²` singleton components and subtracting one per successful merge therefore counts the regions.

## Complexity

- **Time:** `O(n² α(n²))` - a constant number of union-find operations per cell, near linear with path compression.
- **Space:** `O(n²)` for the parent array.

## Edge cases

- All spaces: everything merges into one region.
- A single `/` or `\`: two regions.
- `["/\\", "\\/"]`: slashes meet at corners and enclose a diamond, giving five regions.
- Slashes touching only at a corner: corner contact does not connect regions, since only edges are unioned.
- `n = 1`: the grid has exactly four triangles.
