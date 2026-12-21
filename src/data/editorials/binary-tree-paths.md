Return every root-to-leaf path of a binary tree as a string like `1->2->5`, in any order. The tree has between 1 and 100 nodes and node values may be negative, so a value is a full integer with a possible minus sign, not a single digit. The naive trap is emitting a path whenever a node has no children on one side, or appending to a shared buffer without undoing it: every sibling would inherit the previous subtree's prefix. A leaf is a node with no children at all, and a path must start at the root.

## Approach

Depth-first search with backtracking over a shared buffer of stringified values.

1. Push the current node's value as a string onto the buffer.
2. If both children are null, join the buffer with `->` and append the result to the answer.
3. Otherwise recurse into each non-null child.
4. Pop the value before returning, restoring the buffer for the caller's next branch.

```text
path = []
ans = []

dfs(u):
    if u == null: return
    path.push(str(u.val))
    if u.left == null and u.right == null:
        ans.push(join(path, "->"))
    else:
        dfs(u.left)
        dfs(u.right)
    path.pop()

dfs(root)
return ans
```

Invariant: when `dfs(u)` begins, the buffer holds the values on the path from the root to the parent of `u`; after the push it holds exactly the root-to-`u` path. The tree recursion visits each node once, and only a leaf makes that path complete, so each root-to-leaf path is emitted exactly once. Popping restores the invariant, so sibling subtrees never see each other's values. By induction over the subtree, every emitted string is a root-to-leaf path and every root-to-leaf path is emitted.

## Complexity

- **Time:** `O(n + L·h)` where `L` is the number of leaves and `h` the height - each node is visited once and each leaf path is joined once at a cost of its length. Worst case `O(n²)` for many leaves at large depth, `O(n log n)` for a balanced tree.
- **Space:** `O(h)` for the recursion and buffer, plus the output strings.

## Edge cases

- Single node: one path, just the value, with no arrow.
- Negative values: convert the integer; `-2->-3` keeps the signs.
- A node with exactly one child is not a leaf; the walk continues.
- A skewed tree produces one long path.
- The empty tree is outside the constraints, but the null guard returns an empty list.
