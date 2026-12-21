There are `n` cities and an `n x n` symmetric matrix `isConnected`, where a 1 means two cities are directly connected. A province is a maximal group of directly or indirectly connected cities, so the task is simply to count connected components of the graph. With `n <= 200`, the matrix itself has 40,000 entries and an $O(n^2)$ scan is the natural budget. The naive trap is to count rows containing a 1, or to forget transitivity - a chain `a - b - c` is one province even though `a` and `c` are not directly connected - or to use a union-find when a plain flood fill already fits the matrix.

## Approach

Keep a boolean `visited` array. Scan cities `i` from 0 to `n - 1`; whenever `i` is unvisited, it belongs to a province that has not been counted yet, so run a DFS from it and increment the answer. The DFS marks `i`, then looks at row `i` and recurses into every unvisited `j` with `isConnected[i][j] == 1`.

```text
vis = [false] * n
ans = 0
for i in 0 .. n - 1:
    if not vis[i]:
        dfs(i)
        ans += 1
return ans

dfs(i):
    vis[i] = true
    for j in 0 .. n - 1:
        if not vis[j] and isConnected[i][j] == 1:
            dfs(j)
```

The DFS visits exactly the cities reachable from `i`: by induction on path length, every visited city is connected to `i`, and every city connected to `i` is eventually reached because the recursion follows each edge out of a visited city. Provinces are precisely these reachable sets, they partition all cities, and the outer loop runs a DFS only on the first city of each province, so `ans` ends as the province count.

Because the matrix is symmetric, scanning row `i` is enough; the diagonal 1s only cause `dfs` to skip already visited vertices.

## Complexity

- **Time:** `O(n^2)` - each city is visited once and its whole row is scanned once.
- **Space:** `O(n)` for `visited`, plus `O(n)` recursion depth in the worst case of a single long chain.

## Edge cases

- `n = 1`: one city, one province.
- No connections: every city is its own province, returns `n`.
- Fully connected: one province.
- Diagonal entries are 1 but a city is never its own new province, since it is already marked.
- Recursion depth is at most 200, well within limits.
