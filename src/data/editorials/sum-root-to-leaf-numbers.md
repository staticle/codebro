Each root-to-leaf path spells a number by concatenating its digits, and we must add them all. The trap is treating every node as the end of a path - only nodes with no children are leaves - or collecting path arrays and converting them at the end, which allocates per path. A running prefix value does the concatenation on the fly: appending digit `d` to `s` is `s * 10 + d`.

## Approach

DFS carrying the value built so far:

- Null child: contributes `0`, since an absent subtree has no leaves.
- Otherwise `s = s * 10 + node.val`.
- If the node is a leaf (both children absent), return `s` - the complete number.
- Else return the sum of the results from the two children with the same `s`.

Start with `dfs(root, 0)`.

```text
dfs(node, s):
    if node is null: return 0
    s = s * 10 + node.val
    if node.left is null and node.right is null: return s
    return dfs(node.left, s) + dfs(node.right, s)
return dfs(root, 0)
```

Claim: `dfs(node, s)` returns the sum of the numbers formed by extending `s` along every root-to-leaf path in the subtree. A leaf yields exactly `s * 10 + val`. An internal node's leaves are the disjoint union of its children's leaves, and each child call extends the same prefix, so the sum is exact. Induction on subtree height proves it. The root call with `s = 0` gives the required total, and each leaf lies in exactly one subtree, so nothing is double counted.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` recursion stack; the constraints cap depth at `10`.

## Edge cases

- Single node: returns its digit.
- A zero on the path, e.g. `1 -> 0`: the child is a leaf and contributes `10`; a single-node `0` tree contributes `0`.
- A node with one child is not a leaf; it must not return early.
- Depth at most `10`, so the running value stays far below 32-bit overflow, and the answer is guaranteed to fit.
