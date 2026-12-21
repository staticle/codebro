A frog starts at vertex 1 of a tree with `n` vertices. Every second it jumps uniformly at random to an unvisited neighbor; if none exists it stays there forever. Return the probability that it is on `target` after `t` seconds. `n` is at most 100, but the number of jump sequences is exponential, so the naive trap is enumerating paths; another trap is forgetting the "cannot stay until stuck" rule and answering for a frog that may idle.

## The key observation

Because the frog never revisits, its walk is strictly away from vertex 1: root the tree at 1 and it only ever moves to children. At a vertex `u`, the number of choices is its child count, `len(g[u]) - (u != 1)` - the degree minus its one parent, except the root which has no parent. So the probability of a path is the product of `1 / child count` along it, and every vertex at depth `d` is reached exactly at second `d`. A level-by-level BFS handles all vertices reached within `t`.

## Approach

The reference solution runs a BFS over levels while `t >= 0`:

- Build adjacency and queue `(1, 1.0)` with vertex 1 visited.
- For each level: pop `(u, p)`; compute `cnt`. If `u == target`, return `p` when `cnt * t == 0` (either no children, so the frog is stuck, or no time left, so it stops), otherwise return 0 (it must jump away and can never return). Push each unvisited neighbor with probability `p / cnt`.
- Decrement `t` after the level; return 0 if the queue empties first.

```text
g = adjacency of edges
q = [(1, 1.0)]; visited = {1}
while q not empty and t >= 0:
    for each (u, p) in the current level:
        cnt = len(g[u]) - (u != 1)
        if u == target:
            return p if cnt * t == 0 else 0
        for v in g[u] not visited:
            visited.add(v); q.append((v, p / cnt))
    t -= 1
return 0
```

By induction on depth, each vertex is enqueued once with probability equal to the product of uniform choices along the unique root path - the tree has no cycles, so probabilities split exactly `p / cnt` per child and sum correctly at each level. When the target is popped at depth `d`, the remaining time is `t - d`. If time remains and the target has children, the frog must leave and never comes back, so 0 is right; if it has none or time is up, it stays, so `p` is right. If the target never appears before time runs out, the final 0 is right.

## Complexity

- **Time:** `O(n)` - each vertex and edge is processed once.
- **Space:** `O(n)` for adjacency, queue and visited.

## Edge cases

- `n = 1, target = 1`: `cnt = 0`, so the answer is 1 for any `t`.
- `target = 1` with children and `t > 0`: the frog leaves, answer 0; with `t = 0`, answer 1.
- Reaching `target` exactly at `t` always returns the accumulated probability.
- Reaching a leaf early keeps the frog there, so `cnt = 0` returns `p`.
- If the target is deeper than `t`, the search runs out and returns 0.
