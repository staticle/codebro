Count paths from node `1` to node `n` along which `distanceToLastNode` strictly decreases at every step. Two things make the naive attempts fail: the graph is weighted, so a BFS that counts edges does not give the true distances to `n`, and the graph is undirected, so enumerating paths is exponential. The restriction is what rescues the problem: requiring a strict decrease in distance removes all cycles, so once distances are known the usable edges form a DAG.

## The key observation

Dijkstra from node `n` computes every `distanceToLastNode` at once - the graph is undirected, so shortest paths from `n` are shortest paths to `n`. After that, a memoized DFS from `1` that only follows neighbors with a strictly smaller distance counts exactly the restricted paths, and memoization is safe because the number of paths from a node does not depend on how the node was reached.

## Approach

- Build an adjacency list of `(neighbor, weight)` pairs from the undirected edges.
- Run Dijkstra starting at `n` with `dist[n] = 0` and `dist[v] = infinity` elsewhere; relax each edge and push improvements into the heap.
- Define `dfs(i)`: if `i == n`, return `1`; if it is memoized, return the cached value; otherwise sum `dfs(j)` over neighbors `j` with `dist[i] > dist[j]`, take the sum modulo `10^9 + 7`, cache and return it.
- Return `dfs(1)`.

```text
dist = [infinity] * (n + 1)
dist[n] = 0
heap = [(0, n)]
while heap not empty:
    d, u = pop min
    for (v, w) in adj[u]:
        if dist[v] > dist[u] + w:
            dist[v] = dist[u] + w
            push (dist[v], v)

memo = {}
dfs(i):
    if i == n: return 1
    if i in memo: return memo[i]
    ans = 0
    for (j, _) in adj[i]:
        if dist[i] > dist[j]:
            ans = (ans + dfs(j)) % MOD
    memo[i] = ans
    return ans

return dfs(1)
```

Every restricted path from `i != n` has a first step to a neighbor `j` with `dist[i] > dist[j]`, and the rest of it is itself a restricted path from `j`; conversely, prefixing `i` to any restricted path from such a `j` yields a restricted path, so `dfs(i) = sum dfs(j)` over exactly those neighbors, with `dfs(n) = 1` for the empty suffix. The distance strictly decreases along every recursive call, so no node can repeat and the recursion terminates even though the underlying graph has cycles. Dijkstra's distances are exact shortest distances (all weights are positive), so the predicate `dist[i] > dist[j]` is precisely the problem's restriction. Memoization is valid because the recurrence depends only on `i`, and the modular reductions preserve the count modulo `10^9 + 7`.

## Complexity

- **Time:** `O((n + E) log n)` for Dijkstra plus `O(n + E)` for the memoized DFS, where `E = edges.length`.
- **Space:** `O(n + E)` for the adjacency list, distances, heap and memo table.

## Edge cases

- `n = 1`: `dfs(1)` hits the base case immediately and returns `1`.
- Equal distances: the comparison is strict, so such neighbors are never followed.
- A neighbor with a larger distance is never followed, even if an edge exists.
- The graph is guaranteed connected, so every node has a finite distance and `-1`/`infinity` sentinels never leak into arithmetic.
- The answer can be astronomically large, hence the modulo at every addition.
- Weights are positive, which is what makes Dijkstra applicable; zero-weight edges would still work, negative ones would not.
