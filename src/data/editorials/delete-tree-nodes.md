A tree is given by a parent array (`parent[0] == -1` for the root) and a value per node. Every subtree whose node values sum to zero must be removed, and the task is to return how many nodes remain.

The naive trap is to delete zero-sum nodes as you meet them while walking top-down, which changes the sums of ancestors, or to recompute each subtree sum from scratch, which is `O(n^2)` on a chain. A bottom-up pass computes each subtree's sum and surviving size once.

## The key observation

Removing a zero-sum subtree does not change any ancestor's sum, because the removed subtree contributed exactly zero. So each subtree's sum can be computed once on the original tree, bottom-up, and the removal decision for a node can be made immediately after its children are processed.

## Approach

Build a children adjacency list from `parent` (for each `i >= 1`, add `i` to `children[parent[i]]`). Then run a post-order DFS returning a pair `(sum, count)`:

- Start with `sum = value[i]`, `count = 1`.
- For each child, add the child's `sum` and `count`.
- If the resulting `sum` is zero, set `count = 0`, because the whole subtree is removed.
- Return the pair.

The answer is the root's count. The Ruby reference does the same post-order with an explicit stack instead of recursion.

```text
children = adjacency from parent
dfs(i):
    s = value[i]
    m = 1
    for j in children[i]:
        (t, n) = dfs(j)
        s += t
        m += n
    if s == 0:
        m = 0
    return (s, m)

return dfs(0).count
```

By induction on the tree: `dfs` returns the total value of the subtree rooted at `i` and the number of its nodes that survive all removals inside it. A removed child contributes `0` to the sum - so the parent's sum is unaffected - and `0` to the count. If the subtree's own sum is zero it is removed wholesale, including children with nonzero sums, which is exactly what the statement asks, and `count = 0` reflects that. Otherwise the surviving children counts are added. The root's count is therefore the total number of remaining nodes.

## Complexity

- **Time:** `O(n)` - each node and edge is visited once.
- **Space:** `O(n)` - the adjacency list plus the recursion stack.

## Edge cases

- The root's subtree sums to zero: everything is removed, answer `0`.
- No subtree sums to zero: the answer is `n`.
- A zero-sum leaf is removed but leaves its parent's sum unchanged.
- Negative values can cancel positive ones, so a subtree can sum to zero without containing a zero-valued node.
- A chain of `10^4` nodes can exceed a language's default recursion depth; the Ruby reference uses an explicit stack for that reason.
- Removing a subtree removes its nonzero descendants too - the statement removes subtrees, not individual zero-sum nodes.
