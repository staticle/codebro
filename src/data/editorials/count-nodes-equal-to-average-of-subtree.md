Count the nodes of a binary tree whose value equals the floored average of all values in their subtree. The naive approach recomputes each subtree's sum and size by walking it, which is `O(n^2)` on a skewed chain - the trap. The averages have structure: a subtree's sum and count are just its children's aggregates plus the node itself, so one bottom-up pass is enough.

## Approach

A post-order DFS returns, for each subtree, a pair `(sum, count)`:

- An empty child returns `(0, 0)`, contributing nothing.
- Recurse into the left and right children.
- `sum = left.sum + right.sum + node.val`, `count = left.count + right.count + 1`.
- The average is `sum // count` (integer division); if it equals `node.val`, increment the answer.
- Return `(sum, count)` upward.

```text
ans = 0
dfs(node):
    if node is null:
        return (0, 0)
    (ls, lc) = dfs(node.left)
    (rs, rc) = dfs(node.right)
    s = ls + rs + node.val
    c = lc + rc + 1
    if s // c == node.val:
        ans += 1
    return (s, c)
dfs(root)
return ans
```

By induction on the tree, `dfs` returns exactly the sum and the number of nodes of the subtree rooted at its argument: the children's results are correct by hypothesis, and adding the current value and one to the count gives the whole subtree. The average test at each node is therefore computed on the true subtree aggregates, and every node is visited exactly once, so `ans` counts precisely the nodes that satisfy the condition. Values are non-negative, so floor division in the reference matches the problem's "rounded down" (in Java, `s / n` truncates, which agrees for non-negative operands).

## Complexity

- **Time:** `O(n)` - each node is processed once, with constant work.
- **Space:** `O(h)` recursion stack for height `h`, `O(n)` in the worst case of a chain, plus `O(1)` per frame.

## Edge cases

- A single node: its average is itself, answer `1`.
- Every leaf: `sum // 1 == value` always, so all leaves count.
- A node with value `0` whose subtree average is `0`: it counts just like any other match.
- A skewed chain: correctness is unaffected, but recursion depth reaches `n`, which matters for stack limits.
- One child missing: the empty side contributes `(0, 0)`, handled by the base case.
- Duplicate values: each node is judged on its own subtree, so duplicates are counted independently.
