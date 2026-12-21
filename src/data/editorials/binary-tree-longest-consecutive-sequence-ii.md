This is the harder sibling of the longest consecutive sequence problem: the path may increase or decrease, and it may bend at a node, using one child on each side (child-parent-child). With up to 30,000 nodes, re-running a walk from every node is $O(n^2)$ on a degenerate tree. The naive traps are following only downward parent-child chains, which misses paths that pass through a node from one child to the other, and tracking only one direction, which misses paths that continue on the other side with the opposite step.

## Approach

Do one post-order DFS. Each node returns two lengths:

- `inc`: the longest consecutive run ending at this node that increases by one as it climbs from a descendant (reading downward it is `node, node-1, node-2, ...`).
- `dec`: the longest consecutive run starting at this node that increases by one going down (`node, node+1, node+2, ...`).

For a child with value `child.val`: if `child.val + 1 == node.val`, the child can extend `inc` to `child.inc + 1`; if `child.val - 1 == node.val`, it can extend `dec` to `child.dec + 1`. Both children are tried and the maximum taken for each. Then `inc + dec - 1` is the longest monotone path passing through the node (the node is counted once), which updates the global answer.

```text
dfs(node):
    if node == null: return (0, 0)
    inc = 1; dec = 1
    (linc, ldec) = dfs(node.left)
    (rinc, rdec) = dfs(node.right)
    if node.left != null:
        if node.left.val + 1 == node.val: inc = linc + 1
        if node.left.val - 1 == node.val: dec = ldec + 1
    if node.right != null:
        if node.right.val + 1 == node.val: inc = max(inc, rinc + 1)
        if node.right.val - 1 == node.val: dec = max(dec, rdec + 1)
    ans = max(ans, inc + dec - 1)
    return (inc, dec)
```

By induction on the subtree, `inc` and `dec` are the longest runs of their kind starting (or ending) at the node: a run either stops at the node, or continues into a child whose value matches the required step, and the maximum over both children covers every choice. Any monotone path has a unique topmost node. Read in its increasing direction, the path arrives at that node from one side (contributing an `inc` arm) and leaves on the other (a `dec` arm), or uses just one arm, so its length is at most `inc + dec - 1` there and is therefore counted by the answer. Conversely, the arms realize a genuine path with consecutive values, so the answer is never too large. Reading a decreasing path in reverse handles the symmetric case.

## Complexity

- **Time:** `O(n)` - each node is processed once.
- **Space:** `O(h)` recursion stack, `O(n)` for a skewed tree.

## Edge cases

- A single node: returns 1.
- Equal or non-adjacent values: neither condition holds, both arms reset to 1.
- Only one child: the other return is `(0, 0)` and contributes nothing.
- Negative values: only differences matter.
- Duplicate values elsewhere in the tree: they break the run because the difference is 0, not 1.
