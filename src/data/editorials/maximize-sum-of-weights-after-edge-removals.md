Keep a subset of the edges of a weighted tree so that every node keeps edges to at most `k` other nodes, maximizing the kept weight. With up to `10^5` nodes, enumerating edge subsets is hopeless, and a local greedy ("keep the `k` heaviest edges at each node") conflicts between endpoints. The constraint is per node, which invites rooting the tree and solving each subtree bottom-up.

## The key observation

Suppose each child subtree of `u` is already solved. Keeping edge `(u, v)` changes the subtree's value by `gain = w + b_v - a_v`, where `a_v` is the child's best value when the edge to `u` is dropped and `b_v` when it is kept. Gains are independent of one another, so `u` should keep the largest positive gains: at most `k` of them, or at most `k - 1` if the edge to its parent is already kept.

## Approach

- `dfs(u, parent)` returns a pair `(a, b)`: the best value of `u`'s subtree when the parent edge is absent (`a`, at most `k` child edges) and when it is present (`b`, at most `k - 1`).
- For each child, add `a_v` to a base and collect `gain = w + b_v - a_v` when it is positive.
- Sort the gains descending; then `a = base + sum of the first k` and `b = base + sum of the first k - 1`.
- The answer is the root's `a` (the reference returns `max(a, b)`, which is `a` since `a >= b`).

```text
dfs(u, parent) -> (a, b):
    base = 0
    gains = []
    for (v, w) in adj[u] where v != parent:
        (av, bv) = dfs(v, u)
        base += av
        gain = w + bv - av
        if gain > 0:
            gains.push(gain)
    sort gains descending
    a = base + sum(gains[0 : k])
    b = base + sum(gains[0 : k - 1])
    return (a, b)

return dfs(0, -1).a
```

The invariant is that `a` and `b` are exactly optimal for the subtree under their parent-edge states. By induction on subtree height: in state `a`, `u` may keep at most `k` child edges; each kept edge contributes `w + b_v` instead of `a_v`, and the child values are optimal by hypothesis. Since the choices are independent and the gains sorted, taking the top positive ones is optimal. State `b` has one edge already used by the parent, leaving `k - 1`. The root has no parent edge, so `a` is the answer.

## Complexity

- **Time:** `O(n log n)` - each node sorts its children's gains; the total is dominated by the largest degree.
- **Space:** `O(n)` for the adjacency list and the recursion.

## Edge cases

- `k = 1`: every node keeps at most one edge; `b` keeps none.
- `k` at least the maximum degree: nothing needs removing, every positive gain is kept.
- All gains non-positive: a subtree keeps no child edge and its value is 0.
- A star with one huge edge versus many medium ones: sorting picks the true best combination.
- `n = 2`: the single edge is kept for any `k >= 1`.
