Find, for every node, the length of the shortest directed path from node 0 whose edge colors alternate, or `-1` if none exists. A plain BFS over nodes is wrong - reaching a node via a red edge leaves different options than reaching it via a blue one - and enumerating paths with DFS is exponential. The right state includes the color of the last edge.

## The key observation

The state is `(node, color of the arriving edge)`. From `(i, c)` you may only take edges of color `1 - c`. The graph has `2n` states and at most `2E` state transitions, so a multi-source BFS from `(0, red)` and `(0, blue)` - both at distance 0, since the first edge may be either color - finds every shortest alternating path.

## Approach

- Build two adjacency lists: `g[0]` for red edges, `g[1]` for blue.
- Initialize a queue with `(0, 0)` and `(0, 1)`; mark both states visited.
- Process the queue level by level (`d = 0, 1, ...`), each level being one BFS layer.
- Pop `(i, c)`: if `ans[i]` is still `-1`, set it to `d`.
- Push each unvisited neighbor `j` reached by a `1 - c` colored edge as `(j, 1 - c)`, marking it visited.
- Return `ans`.

```text
g = [red adjacency, blue adjacency]
q = [(0, 0), (0, 1)]; vis[0][0] = vis[0][1] = true
ans = [-1] * n; d = 0
while q not empty:
    next = []
    for (i, c) in q:
        if ans[i] == -1: ans[i] = d
        for j in g[1 - c][i]:
            if not vis[j][1 - c]:
                vis[j][1 - c] = true
                next.append((j, 1 - c))
    q = next; d += 1
return ans
```

BFS explores states in non-decreasing distance, so the first time a node appears in a layer, `d` is the length of a shortest alternating path to it - any shorter path would have reached it earlier. Marking visited on enqueue is safe because two paths reaching the same state have identical futures; only the distance matters, and BFS reaches it shortest first. Seeding both starting colors leaves the first edge unconstrained.

## Complexity

- **Time:** `O(n + E)` - each of the `2n` states and each edge transition is processed at most once, where `E = redEdges.length + blueEdges.length`.
- **Space:** `O(n + E)` - adjacency lists, the visited matrix, and the queue.

## Edge cases

- Self-loops and parallel edges are allowed; visited states prevent looping.
- Nodes in disconnected components stay `-1`.
- `n = 1`: the answer is `[0]`.
- Starting both colors at 0 means a single edge of either color is valid.
- `redEdges = [[0,1],[1,2]]`, `blueEdges = []` gives `[0,1,-1]` - a second red edge may not follow the first.
