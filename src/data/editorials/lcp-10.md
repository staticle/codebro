Two cores, preemptible tasks and a binary tree of dependencies; minimize the makespan. The naive traps are simulating schedules (the space of interleavings is enormous) or assuming the answer is the critical path, the heaviest root-to-leaf chain - preemption and parallelism across independent subtrees can undercut that intuition. The right abstraction is that every subtree summarizes into two numbers.

## The key observation

For a subtree let `s` be its total execution time and `t` the minimum time to finish it on two cores. The children are independent, so they can run at the same time; together they need at least `max(t1, t2)` (each child's own optimum) and at least `(s1 + s2) / 2` (two cores process at most two units of work per unit of time). Preemption makes that bound achievable - an idle core can take over pending work from the other subtree at any moment. The root itself depends on both children and is a single task, so its `val` is added serially.

## Approach

Post-order DFS returning `(s, t)` per node:

```text
dfs(node):
    if node is null: return (0, 0)
    (s1, t1) = dfs(node.left)
    (s2, t2) = dfs(node.right)
    s = s1 + s2 + node.val
    t = max(t1, t2, (s1 + s2) / 2) + node.val
    return (s, t)
return dfs(root).t
```

Invariant: `dfs(u)` returns the total work `s_u` in the subtree of `u` and the optimal makespan `t_u` for it. The total is immediate by induction. For the makespan, the children must both finish before the root starts, giving the lower bound `max(t1, t2) + val`, and two cores give `(s1 + s2) / 2 + val`; the recurrence takes the maximum of these bounds plus `val`. Conversely, interleaving the two children's schedules preemptively keeps both cores busy whenever work is available and attains `max(t1, t2, (s1 + s2) / 2)` for the children, after which the root runs alone. So `t_u` is exactly the optimum, and the value returned for the root is the answer. Fractions appear naturally, hence a floating-point return type.

## Complexity

- **Time:** $O(n)$ - one visit per node.
- **Space:** $O(h)$ recursion depth for tree height $h$, $O(n)$ in the worst (skewed) case.

## Edge cases

- Single node: `s = t = val`.
- Missing children: `(0, 0)` leaves the recurrence unchanged.
- Odd totals: half-integer answers such as `7.5` are expected.
- A chain: the answer is the sum of all values.
- A balanced tree: the half-work bound typically dominates, and the `max` picks it correctly.
