For every node of a rooted tree, find the closest ancestor whose value is coprime with the node's own value, or `-1`. The tree can have $10^5$ nodes, so walking up from each node is $O(n^2)$ on a chain. The trap is caching per node without accounting for the current path. The constraint that matters is the tiny value range, $1 \le nums[i] \le 50$: only 50 distinct values exist, so the path can be summarized by, for each value, the deepest node on the current root path carrying it.

## The key observation

During a DFS the current path is exactly the ancestor set. Keep 50 stacks, one per value, holding `(node, depth)` for the nodes of that value on the path; the top of a stack is the deepest - hence closest - node with that value. For node `i`, the candidate ancestors are the tops of stacks for values coprime with `nums[i]`, and the best candidate is the one with maximum depth. Precompute the coprime partners for 1..50 with `gcd` once.

## Approach

1. Build an adjacency list from the edges.
2. Precompute `f[v]` = all values `u` in 1..50 with `gcd(v, u) == 1`.
3. Run `dfs(0, -1, 0)` on the root: for node `i`, scan `v` in `f[nums[i]]`, look at the top of `stacks[v]`, and keep the deepest one as `ans[i]`.
4. For each child, push `(i, depth)` onto `stacks[nums[i]]`, recurse, then pop - the stack must reflect only the current path when the child's subtree is done.
5. Return `ans`.

```text
f[v] = [u in 1..50 if gcd(v, u) == 1]
stacks[v] = empty stack of (node, depth)

dfs(i, parent, depth):
    best = -1, bestDepth = -1
    for v in f[nums[i]]:
        if stacks[v] not empty and stacks[v].top.depth > bestDepth:
            best, bestDepth = stacks[v].top
    ans[i] = best
    for child j of i with j != parent:
        stacks[nums[i]].push((i, depth))
        dfs(j, i, depth + 1)
        stacks[nums[i]].pop()

ans = [-1] * n
dfs(0, -1, 0)
```

When `dfs(i)` computes `ans[i]`, the stacks contain exactly the ancestors of `i`: each was pushed on the way down and none has been popped yet. The top of a stack is the deepest node of that value, so among ancestors with a given value we consider the closest. Scanning all values coprime to `nums[i]` and taking the maximum depth yields the closest coprime ancestor overall. Pushing before descending and popping after restores the stacks exactly, so sibling subtrees cannot see each other's nodes.

## Complexity

- **Time:** $O(50^2 + 50n)$ - precomputing the coprime table, then each node scans at most 50 partner values, and each edge performs one push and one pop.
- **Space:** $O(n)$ for the adjacency list, the stacks (at most one entry per node on the current path), and the answer.

## Edge cases

- The root has no ancestors, so `ans[0] = -1`.
- Value 1 is coprime with everything, including other 1s (`gcd(1,1) = 1`), so a 1-valued ancestor qualifies.
- Equal values greater than 1, such as 2 and 2, are never coprime - `gcd(v,v) = v` - so they are not partners.
- No coprime ancestor: `-1`.
- On a deep chain the stack top is the nearest ancestor, not the root.
- Values repeat across branches; the pop guarantees no leakage between subtrees.
