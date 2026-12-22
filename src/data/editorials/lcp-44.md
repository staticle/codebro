The firework is a binary tree whose node values are color kinds; count how many distinct colors appear. With at most 1000 nodes there is no need for cleverness - a traversal with a set is optimal up to constants. The naive trap is to return the node count: duplicates are exactly what the set removes, and the second example (`[3,3,3]`) expects `1`, not `3`. The bounds are small enough that almost anything passes, so the goal is the most direct expression of "distinct values", not a clever one.

## Approach

Walk the tree depth-first, inserting each value into a hash set, and return the set's size.

```text
seen = empty set
dfs(node):
    if node is null: return
    seen.add(node.val)
    dfs(node.left)
    dfs(node.right)
dfs(root)
return size(seen)
```

Every node is visited exactly once, so every value present in the tree is inserted, and nothing else is. The set keeps one copy per distinct value, so its size is exactly the number of distinct colors. Both children are always visited, including when a value was already seen - skipping them would drop colors from the other subtree.

Formally, by induction over the subtree: a null node contributes no values, and for a non-null node the final set contains its own value plus exactly the values of both subtrees, which is every value present and no other. An iterative stack-based traversal would behave identically; the recursive form is just shorter.

## Complexity

- **Time:** $O(n)$ - one visit per node, expected $O(1)$ per set insertion.
- **Space:** $O(n)$ worst case: up to `n` distinct values in the set plus the recursion stack of height `h`.

## Edge cases

- Single node: `1`.
- All values equal: `1`.
- All values distinct: `n`.
- Duplicate values in different subtrees: counted once.
- A skewed tree: the set stays small, but recursion depth reaches `n`.
- Values are bounded by 1000, so a boolean array would also work - the set does not rely on that bound.
- An empty tree (outside the constraints): the DFS returns immediately and the answer is `0`.
