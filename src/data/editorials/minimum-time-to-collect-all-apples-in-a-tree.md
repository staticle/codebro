A tree rooted at 0 has apples on some vertices; start at 0, collect every apple, and come back to 0, spending one second per edge. The naive traps are summing the distance from 0 to each apple - shared edges get counted many times - and counting a one-way trip, since the walk must return. The property that settles it: an edge is worth crossing exactly when the subtree behind it contains an apple, and then it is crossed exactly twice.

## The key observation

A tour that starts and ends at 0 crosses every edge an even number of times, and it must cross the edge above a subtree in both directions if that subtree holds an apple. So the minimum is twice the number of edges in the minimal subtree connecting 0 with all apple vertices; no other edge can be avoided.

## Approach

1. Build an undirected adjacency list from `edges`, and a `visited` array.
2. `dfs(u, cost)` marks `u` visited and sums `dfs(v, 2)` over unvisited neighbors - the 2 is the round trip across `(u, v)`, and the child adds the round trips inside its subtree.
3. If `u` has no apple and the children contributed nothing, return 0: the subtree is pruned.
4. Otherwise return `cost + total`.
5. Call `dfs(0, 0)`, since the root has no parent edge.

```text
g = adjacency list from edges
visited = [false] * n

dfs(u, cost):
    if visited[u]:
        return 0
    visited[u] = true
    total = 0
    for v in g[u]:
        total += dfs(v, 2)
    if not hasApple[u] and total == 0:
        return 0
    return cost + total

return dfs(0, 0)
```

`dfs` returns the minimal seconds needed to serve the apple subtree of `u`, starting and ending at `u`, plus the parent-edge cost when that subtree is non-empty. A child without apples returns 0 and its edge is never crossed; a child with apples contributes the edge twice plus its interior round trips. The graph is a tree, so `visited` makes each edge considered once from the parent side, and the lower bound from the observation matches this construction. The root call returns the total.

## Complexity

- **Time:** `O(n)` - each vertex and edge is visited once.
- **Space:** `O(n)` - adjacency list, `visited`, and the recursion stack (which can reach `n` in a chain).

## Edge cases

- No apples: every subtree returns 0, answer 0.
- An apple only at the root: answer 0, since collecting it costs no edge.
- A chain with one apple at the far end: `2 * (n - 1)`.
- A star with apples in two leaves: 4.
- Apples in one deep subtree: shared edges are crossed once, not once per apple - the reason summing distances fails.
- A deep chain: recursion depth reaches `n`, so languages with a small stack may need an iterative DFS.
