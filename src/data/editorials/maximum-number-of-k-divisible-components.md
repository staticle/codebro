Given a tree with a value on each node and an integer `k`, remove some edges so that every remaining component has a value sum divisible by `k`, and maximize the number of components. The sum of all values is guaranteed divisible by `k`. Trying all subsets of the `n - 1` edges is exponential; a top-down greedy also fails, because whether a branch can be cut depends on the sums below it.

## The key observation

Root the tree at node `0` and compute each node's subtree sum bottom-up. If a subtree sum is divisible by `k`, cutting the edge to its parent is safe: the detached part is a valid component, and the rest of the tree still has a divisible sum (the total minus a multiple of `k`). Cutting every such edge is also optimal, because any valid split can only cut edges whose lower subtree is divisible.

## Approach

Build an adjacency list, then run a DFS from the root carrying the parent to avoid revisiting it. Each call starts with `values[i]`, adds the returned sums of its children, and increments the answer when the result is divisible by `k`. The returned subtree sum feeds the parent.

```text
ans = 0
dfs(i, parent):
    s = values[i]
    for j in neighbors(i):
        if j != parent: s += dfs(j, i)
    if s % k == 0: ans += 1
    return s
dfs(0, -1)
return ans
```

Sums can reach `3 * 10^4 * 10^9`, so they need 64-bit arithmetic.

## Correctness

Greedy count: after cutting every edge whose child subtree is divisible, the number of components is the number of nodes whose subtree sum is divisible. Every cut increases the component count by one, the root's whole-tree sum is divisible by the guarantee, and there is one component per divisible subtree.

Upper bound: take any valid split with `c` components and consider one of its cut edges at child `x`. Every component inside `x`'s subtree lies wholly inside it, since the only connection to the outside is the cut edge, and each has a sum divisible by `k` - so `x`'s subtree sum is divisible too. Distinct cut edges have distinct child nodes, so `c - 1` different nodes have divisible subtree sums, and `c - 1 <= D - 1` where `D` is that total count. Hence `c <= D`, and the greedy achieves `D`.

## Complexity

- **Time:** `O(n)` - each node and edge is visited once.
- **Space:** `O(n)` for the adjacency list and the recursion depth; a chain of 3 * 10^4 nodes may require an iterative DFS or a raised recursion limit in languages with small default stacks.

## Edge cases

- `n = 1`: the single subtree sum is divisible by the guarantee, answer `1`.
- `k = 1`: every subtree is divisible, so every edge is cut and the answer is `n`.
- Zero values: `0 % k == 0`, so zero-valued leaves are cut off as their own components.
- Intermediate subtree sums need not be divisible: they flow upward, and the guaranteed divisible root total absorbs the remainder.
- Large values: 32-bit sums overflow, which is why the reference uses `long`.
