A binary tree must be decorated by inserting a `-1` light between every node and each of its children: for a left child the `-1` becomes the left child and the old child becomes its left child, and mirror-wise for a right child. The root keeps its value and is never wrapped. The real pitfalls are inserting above the root, putting the `-1` on the wrong side, or stopping after one level - every original edge, however deep, needs its own light.

## Approach

- Recurse on both children first, so each child subtree is already fully decorated.
- If the decorated left child exists, replace it with a new `-1` node whose left child is that subtree.
- Do the same on the right, with the `-1` node's right child set instead.
- Return the node; the root call is returned as-is.

```text
dfs(v):
    if v is null: return null
    l = dfs(v.left)
    r = dfs(v.right)
    if l != null: v.left = node(-1, left = l)
    if r != null: v.right = node(-1, right = r)
    return v
return dfs(root)
```

By induction on the height of a subtree: for a leaf, `dfs` returns it unchanged and it has no edges, so the claim holds. For an internal node, the induction hypothesis says both returned children are correctly decorated. Wrapping each non-null one in a `-1` node on its original side inserts exactly one light on the edge to it, while the child's own subtree already has lights on all of its edges. The root is only returned, never wrapped, so its value is preserved. Every original edge gets exactly one light and no new edge is left bare.

## Complexity

- **Time:** `O(n)` - each node is visited once and creates at most one new node.
- **Space:** `O(h)` recursion depth, `O(n)` in the worst case for a skewed tree; the output tree has `2n - 1` nodes.

## Edge cases

- A single node: returned unchanged.
- Only a left child: only the left edge gets a light.
- Only a right child: only the right edge gets a light.
- A skewed chain of `n` nodes: depth `n`, so the recursion must handle the limit.
- Node values are `0..1000`, so `-1` is unambiguous.
