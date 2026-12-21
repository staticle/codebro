A connected component is complete when an edge exists between every pair of its vertices; count such components. With `n ≤ 50` almost anything passes, but the naive trap is checking completeness pair by pair with a nested loop after separately deriving the components - easy to get wrong around isolated vertices. The degree sum gives a one-line test instead.

## The key observation

For a connected component with `x` vertices, the number of edges is at most `x(x-1)/2`, with equality exactly when the component is complete. Summing degrees over the component counts each internal edge twice and nothing outside it - a component has no edge leaving it - so with `y = Σ degree`, `y = 2·edges`. Completeness is therefore equivalent to `y = x(x-1)`.

## Approach

- Build adjacency lists.
- DFS from each unvisited vertex, returning `(x, y)`: the number of vertices and the sum of their degrees.
- If `x * (x - 1) == y`, count the component.

```text
build g[a].append(b), g[b].append(a)
vis = [false] * n
ans = 0

dfs(i):
    vis[i] = true
    x = 1
    y = len(g[i])
    for j in g[i]:
        if not vis[j]:
            (a, b) = dfs(j)
            x += a
            y += b
    return (x, y)

for i in 0 .. n - 1:
    if not vis[i]:
        (x, y) = dfs(i)
        if x * (x - 1) == y:
            ans += 1
return ans
```

DFS from an unvisited `i` visits exactly the connected component of `i`: it never crosses to another component - edges only connect vertices within one - and it reaches everything connected to `i`. The accumulated `y` is the degree sum over that component, hence twice its edge count. By the observation, `x(x-1) == y` holds iff the component is complete, so each component is tested once and counted iff complete.

## Complexity

- **Time:** `O(n + E)` - each vertex and edge is visited once.
- **Space:** `O(n + E)` for the adjacency lists and visited array (plus `O(n)` recursion depth).

## Edge cases

- Isolated vertex: `x = 1, y = 0`, and `0 == 0` - counted as complete, correctly.
- `edges = []`: the answer is `n`.
- A tree component of size 3 (`x = 3, y = 4`) is not complete, since `3·2 = 6 ≠ 4`.
- `n = 1`.
- No repeated edges, so the degree sum needs no deduplication.
- A component with `x(x-1)` edges must be complete: a simple graph cannot hold more edges than vertex pairs.
