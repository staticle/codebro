A tree rooted at `0`: Alice starts at the root and walks to some leaf, Bob starts at `bob` and walks to the root. Each gate with `amount[v] < 0` charges a price and each with `amount[v] > 0` pays a reward. If both arrive at a node at the same second they split the amount; whoever arrives earlier opens the gate and the later one gets nothing. Maximize Alice's net income. `n` reaches 10^5. The naive trap is simulating both walks for every root-to-leaf path - `O(n^2)` - or treating Bob's route as a choice: the tree is acyclic, so his route to the root is forced.

## The key observation

Bob's arrival times are fixed. Compute `ts[v]`, the second Bob reaches `v` on the unique `bob -> 0` path (other nodes never see him). Then Alice, at node `v` at time `t`, earns `amount[v]` if `t < ts[v]`, `amount[v] / 2` if `t == ts[v]`, and `0` if `t > ts[v]`. The problem collapses to maximizing that per-node sum over all root-to-leaf paths - one DFS.

## Approach

- Build the adjacency list and initialize `ts` to `n` (a time Alice can never exceed).
- `dfs1(v, parent, time)` searches from `bob` for node `0`. When it finds it, it records `ts[0]`, and as the recursion unwinds it records `ts[child] = time + 1` for each node on the path. Afterwards set `ts[bob] = 0`.
- `dfs2(v, parent, time, income)` applies the earning rule at `v`, updates the answer if `v` is a leaf (degree 1, non-root), and recurses. The answer is the maximum over leaves.

```text
ts = [n] * n

dfs1(v, parent, time):
    if v == 0:
        ts[0] = min(ts[0], time)
        return true
    for u in adj[v] where u != parent:
        if dfs1(u, v, time + 1):
            ts[u] = min(ts[u], time + 1)
            return true
    return false

dfs1(bob, -1, 0)
ts[bob] = 0

ans = -infinity
dfs2(v, parent, time, income):
    if time == ts[v]:
        income += amount[v] // 2
    elif time < ts[v]:
        income += amount[v]
    if v != 0 and degree(v) == 1:
        ans = max(ans, income)
        return
    for u in adj[v] where u != parent:
        dfs2(u, v, time + 1, income)

dfs2(0, -1, 0, 0)
return ans
```

The path from `bob` to `0` is unique in a tree, so `dfs1` records Bob's exact arrival time for every node on it; all other nodes keep `ts = n`, which exceeds any Alice time, correctly meaning Bob never opens them. The earning rule in `dfs2` is a direct translation of the statement: earlier means Alice pays or collects alone, equal means they share, later means the gate is already open. `dfs2` visits every root-to-leaf path exactly once, carrying the exact income sum, so the maximum over leaves is exactly the best net income. Amounts are even, so integer halving is exact.

## Complexity

- **Time:** `O(n)` - each DFS visits each node at most once.
- **Space:** `O(n)` - adjacency list, `ts`, and the recursion stack.

## Edge cases

- Negative totals: the answer can be negative when every gate costs, so the maximum starts at `-infinity`, not `0`.
- Alice arrives after Bob at a node: she earns `0` there.
- A node off Bob's path: Alice always gets the full amount.
- `bob` adjacent to `0`: Bob reaches the root after one move; a chain has exactly one leaf.
- Shared gates are handled by the equality case (`bob != 0`, so no sharing at time `0`).
- Even amounts keep `amount[v] // 2` exact in languages with truncating division.
