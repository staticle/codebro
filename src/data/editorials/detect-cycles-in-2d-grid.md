Given a grid of characters, decide whether some cycle of length at least 4 exists along cells of equal value, moving only up, down, left or right and never immediately back to the cell you came from.

A pair of adjacent cells going back and forth is explicitly not a cycle, so checking "can I return to a visited cell" without tracking the parent produces false positives everywhere. The right model is the graph whose vertices are cells and whose edges join equal-valued orthogonal neighbors: the question is whether that graph contains a cycle.

## Approach

Run a traversal (the reference uses an explicit stack or queue) over each connected component of equal characters, storing for each cell its predecessor:

1. For each cell not yet visited, mark it visited and push `(i, j, parent_i, parent_j)` with parent `(-1, -1)`.
2. Pop a cell and inspect its four neighbors.
3. Skip neighbors outside the grid, neighbors with a different character, and the parent.
4. If a remaining neighbor is already visited, we found a second path to it: return `true`.
5. Otherwise mark it visited and push it with the current cell as parent.

Return `false` after every component has been explored.

```text
vis = m x n false
dirs = [(-1,0),(1,0),(0,-1),(0,1)]
for each (i, j):
    if vis[i][j]: continue
    vis[i][j] = true
    stack = [(i, j, -1, -1)]
    while stack:
        x, y, px, py = pop
        for (dx, dy) in dirs:
            nx, ny = x + dx, y + dy
            if (nx, ny) out of bounds: continue
            if grid[nx][ny] != grid[x][y]: continue
            if (nx, ny) == (px, py): continue
            if vis[nx][ny]: return true
            vis[nx][ny] = true
            push (nx, ny, x, y)
return false
```

Within a component, the traversal visits each cell once and grows a spanning tree, with the parent pointer being the tree edge used to enter a cell. Every non-tree edge joins a cell to an already-visited cell that is not its parent, and that edge plus the tree path between the two cells forms a cycle. Conversely, if a cycle exists in the component, its edges cannot all be tree edges (a tree is acyclic), so some edge will be seen as a back edge and trigger the return. The length-4 rule is automatic: a 4-neighbor grid graph is bipartite and has no triangles, so the shortest cycle closes by a back edge after at least four cells. The parent check is exactly the rule that forbids the two-cell "cycle".

Marking cells visited when pushing (not when popping) keeps each cell in the queue at most once.

## Complexity

- **Time:** $O(m \cdot n)$ - each cell is pushed once and four neighbors are inspected.
- **Space:** $O(m \cdot n)$ for the visited grid and the stack/queue.

## Edge cases

- A single row or column: no cycle can exist, returns `false` - the graph is a path.
- `1 x 1` grid: one cell, no neighbors, `false`.
- A 2x2 block of one character: a genuine 4-cycle, returns `true`.
- Different characters split the grid into separate components; each is explored independently.
- A cell whose only equal neighbor is its parent does not produce a false cycle.
- Large grids (500x500) are fine within the linear bound.
