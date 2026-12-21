`n` cities are joined by weighted bidirectional roads, and the score of a path is the smallest road on it. Return the minimum possible score over paths from city 1 to city `n`. The catch is in the fine print: a path may reuse roads and cities as often as it likes, and only at least one path from 1 to `n` is guaranteed. A naive reading suggests a shortest-path style search, but the score is a minimum, not a sum, and repeating edges changes what is achievable.

## The key observation

Because the path may revisit roads, once the traveler reaches any city in the connected component of city 1 they can detour to any road in that component and come back. So the cheapest road anywhere in the component can always be included in a 1-to-`n` path. Conversely, every road on any 1-to-`n` path belongs to that component, so no path can score below the component's minimum edge. The answer is therefore just the minimum edge weight in the connected component containing city 1.

## Approach

Build an adjacency list of weighted edges, then run a DFS (or BFS) from city 1. Whenever an edge is examined from a visited city, lower the running answer with its weight; recurse into neighbors that have not been visited yet. The reference does exactly this: `ans` starts at infinity and is updated before the visited check, so every edge of the component is seen (twice, once from each endpoint, which is harmless).

```text
g = adjacency list of roads
ans = infinity
vis = [false] * (n + 1)
dfs(1):
    vis[1] = true
    for (b, w) in g[1]:
        ans = min(ans, w)
        if not vis[b]:
            dfs(b)

dfs(1)
return ans
```

The invariant is that when `dfs` returns, `vis` marks exactly the component of city 1 and `ans` equals the minimum weight over all edges with at least one endpoint in that component. Every edge of the component is examined from its first visited endpoint, so `ans` cannot miss one; no edge outside the component is ever examined, so `ans` cannot be lowered spuriously. A path achieving `ans` exists by walking to that edge and back, and the lower bound above makes it optimal. City `n` is guaranteed reachable, but the algorithm never even needs to check it - it explores the whole component.

## Complexity

- **Time:** $O(n + m)$ - each city and road is inspected once per endpoint.
- **Space:** $O(n + m)$ - adjacency list plus the visited array (and a recursion stack of up to $O(n)$).

## Edge cases

- A direct road between 1 and `n`: its weight competes with the rest of the component.
- Parallel roads between the same pair: each is a separate edge, and the minimum is taken over all of them.
- Cities outside the component of 1: ignored, even if they hold a tiny edge.
- The minimum edge touches neither endpoint city: still usable thanks to the detour-and-return allowance.
- `n = 2` with a single road: that road's weight is returned.
- Deep chains of $10^5$ cities: an explicit stack avoids recursion-depth issues.
