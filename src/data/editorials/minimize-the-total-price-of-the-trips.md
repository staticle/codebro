A tree with `n <= 50` nodes, up to 100 trips, and even prices; we may halve the price of any set of non-adjacent nodes, and want the minimum total path-price over all trips. Two traps: optimizing each trip separately (paths overlap, so one halved node helps every trip through it, while adjacency couples the choices), and enumerating independent sets, which is $2^n$ per trip if done naively. The right decomposition is first counting how often each node is used, then solving one weighted independent-set problem on the tree.

## Approach

The path between two nodes is unique in a tree, so the total price without discounts is $\sum_v cnt[v] \cdot price[v]$, where `cnt[v]` is how many trips pass through `v`. A DFS from each start counts this exactly: increment on entry, recurse, and decrement on the way out when the target was not found in that subtree, so only path nodes keep their increment. Halving `v` then saves `cnt[v] * price[v] / 2`, and the task becomes a maximum-weight independent set on the tree with weights `cnt[v] * price[v] / 2`.

The tree DP returns two numbers per node: the best cost of its subtree when the node is not halved, and when it is. If `v` is halved, no child may be halved, so each child contributes its unhalved value; if `v` is not halved, each child contributes the better of its two states.

```text
cnt = [0] * n

dfs_count(v, parent, target):
    cnt[v] += 1
    if v == target: return true
    for u in adj[v] where u != parent:
        if dfs_count(u, v, target): return true
    cnt[v] -= 1
    return false

for (start, end) in trips:
    dfs_count(start, -1, end)

dfs_dp(v, parent) -> (notHalved, halved):
    full = cnt[v] * price[v]
    half = full / 2
    for u in adj[v] where u != parent:
        (a, b) = dfs_dp(u, v)
        full += min(a, b)
        half += a
    return (full, half)

(a, b) = dfs_dp(0, -1)
return min(a, b)
```

The counting invariant is that `cnt[v]` equals the number of trips whose path contains `v`: a node keeps its increment exactly when the search reaches the target below it, and the decrement erases increments on abandoned branches. The DP is exhaustive by cases - every solution either halves `v` (forbidding halved children) or does not (children free) - and each case adds the optimal child sub-solutions, so induction over the tree gives the optimum at the root.

## Complexity

- **Time:** `O(t * n)` for path counting plus `O(n)` for the DP, where `t` is the number of trips.
- **Space:** `O(n)` for the counters, the DP recursion and the tree.

## Edge cases

- `n = 1`: the only trip path is the node itself, and the root may be halved.
- `start == end`: the path is a single node, which is counted once.
- Repeated trips: counts accumulate, correctly weighting the discount.
- Prices are even, so `full / 2` is exact - no rounding decision is needed.
- A leaf's two DP values are its own full and half cost.
- The root is allowed to be halved; taking `min` of both root states covers that.
