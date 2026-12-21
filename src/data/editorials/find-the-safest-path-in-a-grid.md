An $n \times n$ grid has thieves in some cells. The safeness of a path is the minimum Manhattan distance from any of its cells to any thief; maximize it over paths from $(0,0)$ to $(n-1,n-1)$. With $n \le 400$ there are $160000$ cells and exponentially many paths, so the trap is searching paths directly, or recomputing each cell's distance to every thief.

## The key observation

Distance to the nearest thief is a per-cell property, independent of the path: one multi-source BFS from all thieves computes it for every cell. After that, a path with safeness at least $d$ exists exactly when start and end are connected using only cells whose distance is at least $d$. So the answer is the largest threshold $d$ where they connect - sweep cells in decreasing distance and stop the moment a union-find joins the two corners.

## Approach

- Return $0$ immediately if the start or end cell contains a thief.
- Multi-source BFS from every thief to fill `dist`.
- Sort all cells by `dist` descending.
- Activate cells in that order in a union-find over $n \cdot n$ nodes, unioning each with already-active neighbors (those with distance at least the current $d$).
- After activating each cell, check whether the start and end share a root; if so return $d$.

```text
if grid[0][0] == 1 or grid[n-1][n-1] == 1: return 0
dist = infinity grid; q = every thief cell with dist 0
while q not empty:
    (i, j) = q.pop()
    for neighbor (x, y):
        if in bounds and dist[x][y] == infinity:
            dist[x][y] = dist[i][j] + 1
            q.push((x, y))

uf = UnionFind(n * n)
for (d, i, j) in cells sorted by dist descending:
    for neighbor (x, y) in bounds with dist[x][y] >= d:
        uf.union(i*n + j, x*n + y)
    if uf.find(0) == uf.find(n*n - 1):
        return d
return 0
```

The BFS computes exact distances because the grid is unweighted and all thieves are sources at level $0$. After processing all cells with distance above $d$ and some with distance $d$, the start's component is exactly the set reachable through cells of distance at least $d$; equal-distance cells are unioned symmetrically, so their internal order does not matter. Hence the first threshold at which the end joins is the maximum achievable safeness. If either endpoint is a thief, every path's minimum distance is $0$.

## Complexity

- **Time:** $O(n^2 \log n)$ for the sort, plus $O(n^2 \alpha)$ union-find and $O(n^2)$ BFS.
- **Space:** $O(n^2)$ for distances, the sorted order and the union-find.

## Edge cases

- Thief at the start or the destination: answer $0$.
- $n = 1$: the only cell is a thief under the constraints, answer $0$.
- Every cell a thief: answer $0$.
- Ties in distance: order within a group is irrelevant.
- A wide detour near a thief versus a short corridor: the bottleneck is captured by the threshold sweep.
