The edges are guaranteed to be exactly the adjacencies of some grid containing all `n` nodes, and any valid grid may be returned. Node degrees already tell where a node can sit: in a grid with both sides at least 2, a corner has 2 neighbors, a border cell 3, and an interior cell 4; a one-row grid is a path with two degree-1 ends, and a two-row grid has only degrees 2 and 3. With `n` up to `5 * 10^4` the layout has to be reconstructed in linear time. The trap is placing nodes one by one without a consistent orientation - a wrong first row skews every later row.

## Approach

Record every node's degree and keep one representative per degree 1..4. That gives the first row:

- A degree-1 node exists: the graph is a path; start the row at that endpoint.
- No degree-4 node: the grid has two rows; pick a degree-2 node `x` with a degree-2 neighbor `y`, and `[x, y]` spans the short side.
- Otherwise: start at a corner (degree 2), step to its first neighbor, and keep walking - append the current node and move to a neighbor that is not the previous node and has degree < 4 - until another corner is reached. This traces one full side of the rectangle.

Then peel rows: mark the current row visited and build the next row in column order, taking each cell's unique unvisited neighbor.

```text
deg[d] = one node of degree d (or -1)
row = first row as above
ans = [row]
for r in 1 .. n / len(row) - 1:
    mark all nodes of row visited
    nxt = []
    for x in row:
        for y in g[x]:
            if not visited[y]:
                nxt.append(y); break
    ans.append(nxt)
    row = nxt
return ans
```

In the degree-4 case the walk stays on the boundary (degree < 4) and never backtracks, so at every border cell it has exactly one forward boundary neighbor and it stops at the next corner - the row is a complete side. In the other cases the degree pattern forces a full line across the two-row (or one-row) grid. The peel invariant: `ans` holds `r` complete rows in grid order and `row` is the next one; after marking `row`, each of its cells has exactly one unvisited neighbor - directly below - because horizontal and upper neighbors are already visited. Appending them in column order keeps columns aligned, so the final grid's adjacencies are exactly the input edges.

## Complexity

- **Time:** `O(n + m)` - the boundary walk and the peeling visit each node once, and each node scans its neighbors a constant number of times.
- **Space:** `O(n + m)` for adjacency, plus `O(n)` for the output and flags.

## Edge cases

- `n = 2`: one edge; the path case returns a 2x1 grid.
- Path graph: seeded by the degree-1 end, output as a single column.
- `2 x C` grid: no degree-4 node; the degree-2 pair seeds the first line.
- `2 x 2`: all degrees 2; any adjacent pair works.
- Square and rectangular grids: the boundary walk handles both orientations.
- The row length always divides `n`, since it is one grid dimension.
