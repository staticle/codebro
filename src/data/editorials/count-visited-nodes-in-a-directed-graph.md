Every node has exactly one outgoing edge, so a walk from any start is eventually trapped in a cycle. For each node, count the distinct nodes visited before the first repeat. Running the walk independently for every start is `O(n^2)` - `10^10` steps at `n = 10^5` - so the trap is simulation per node. The fix is memoization: walks from different starts merge, and once a node's answer is known every later walk can stop there.

## The key observation

A walk from `i` is a path that either reaches an already-answered node or closes a cycle. In both cases the answer for every node on the path is determined in one backward sweep: a tail node sees everything ahead of it, and a cycle node sees exactly the cycle. The `vis` array records the step at which each node was first seen in the current walk, which is all that is needed to measure the cycle.

## Approach

- Keep `ans[i]` (0 = unknown) and `vis[i]` (0 = unseen in the current walk).
- For each start `i` with `ans[i] == 0`, walk forward with a counter `cnt`, marking `vis[j] = cnt` at each step, until `vis[j] != 0`.
- If `ans[j] == 0`, the walk re-entered itself: the cycle length is `cnt - vis[j] + 1` and the total distinct count is `cnt`.
- Otherwise the walk met a solved node: the total is `cnt + ans[j]` and there is no new cycle.
- Walk backward from `i` while `ans[j] == 0`, assigning `max(total, cycle)` and decrementing `total` each step.

```text
for i in range(n):
    if ans[i]: continue
    cnt, j = 0, i
    while not vis[j]:
        cnt += 1
        vis[j] = cnt
        j = edges[j]
    cycle, total = 0, cnt + ans[j]
    if not ans[j]:
        cycle = cnt - vis[j] + 1
        total = cnt
    j = i
    while not ans[j]:
        ans[j] = max(total, cycle)
        total -= 1
        j = edges[j]
```

For a node at step `p` of the backward sweep, `total` equals the number of distinct nodes reachable from it: `cnt - p + 1` nodes up to the stopping point plus `ans` of that point. If the stopping point is part of the current walk, all `cnt - p + 1` remaining nodes are distinct, but once `p` lies on the cycle the answer is capped at the cycle length - hence `max(total, cycle)`. Nodes already answered are never revisited by a forward walk, because it stops at the first marked node, so every node is walked once.

## Complexity

- **Time:** `O(n)` - each node is visited by one forward walk and one backward sweep.
- **Space:** `O(n)` for `ans` and `vis`.

## Edge cases

- One big cycle: every node gets the cycle length.
- A tail feeding a cycle: tail nodes add their distance to the cycle length.
- Many small components: handled independently.
- `n = 2` with `edges = [1, 0]`: both answers are `2`.
