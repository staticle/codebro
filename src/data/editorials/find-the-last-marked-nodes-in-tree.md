Marking spreads one edge per second: starting from node `i`, every unmarked neighbor of a marked node is marked each second. The last marked node from `i` is therefore any farthest node from `i`. Running a BFS from every start would be `O(n^2)`, too slow for `n = 10^5`. Trees give a shortcut: a farthest node from any node is always one of the two endpoints of a diameter. The trap is either the quadratic BFS or mishandling ties.

## Approach

Run three DFS traversals, each filling a distance array:

1. from node 0: the farthest node is `a`.
2. from `a`: the farthest node is `b`, and `distA` holds distances from `a`. The pair `(a, b)` is a diameter.
3. from `b`: `distB` holds distances from `b`.

For each node `i`, the answer is `a` if `distA[i] > distB[i]`, otherwise `b`. The reference `lastMarkedNodes` does exactly this.

```text
dist0 = dfs(0);  a = argmax dist0
distA = dfs(a);  b = argmax distA
distB = dfs(b)
for i in 0 .. n-1:
    ans[i] = a if distA[i] > distB[i] else b
```

Marking from `i` reaches node `v` at time `dist(i, v)`, so the last marked node is a node of maximum distance. The standard tree lemma says that for diameter endpoints `a` and `b`, every node's eccentricity is `max(dist(i,a), dist(i,b))`: let `u` be the projection of `i` on the diameter; any node `f` with `dist(u,f) > max(dist(u,a), dist(u,b))` would, joined to the farther endpoint, give a path longer than the diameter, and the triangle inequality gives `dist(i,f) <= dist(i,u) + dist(u,f)`. Comparing the two distances selects a farthest node, and ties may be broken arbitrarily since the statement accepts any answer.

## Complexity

- **Time:** `O(n)` - three traversals of a tree with `n-1` edges.
- **Space:** `O(n)` - adjacency list and three distance arrays.

## Edge cases

- `n = 2`: `[1, 0]`.
- Ties (a center node): either endpoint is accepted; the code returns `b`.
- Star: every leaf is a diameter endpoint; each leaf answers another leaf.
- Path: each node answers the farther end.
- Starting at a diameter endpoint: the other endpoint is returned.
- A disconnected graph cannot occur, since the input is a valid tree.
