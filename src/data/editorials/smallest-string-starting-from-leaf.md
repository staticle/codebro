You are given the root of a binary tree whose values in `[0, 25]` encode the letters `'a'` to `'z'`, and must return the lexicographically smallest string that starts at a leaf and ends at the root. The tree has at most 8500 nodes. The constraint that matters is that the string is read leaf-to-root, so the first character compared is the leaf's, not the root's - the naive trap is comparing root-to-leaf prefixes as they are built, and materializing every leaf string just to sort them wastes memory. The reference does one depth-first traversal carrying the root-to-leaf path, reverses it only at leaves, and keeps the running minimum.

## Approach

- Initialize `ans = "{"`, the character just after `'z'`, so every real candidate is smaller.
- Traverse with `dfs(node)` carrying a mutable `path` of characters from the root.
- On entry, push `char('a' + node.val)`.
- If the node is a leaf, build `candidate` by reversing `path` and joining, then keep it if it is smaller than `ans`.
- Otherwise recurse into both children.
- On exit, pop the character.

```text
ans = "{"
path = []

dfs(node):
    if node is null: return
    path.push('a' + node.val)
    if node is a leaf:
        candidate = join(reverse(path))
        if candidate < ans: ans = candidate
    else:
        dfs(node.left)
        dfs(node.right)
    path.pop()

dfs(root)
return ans
```

The traversal invariant is that when `dfs` is called on a node, `path` holds exactly the characters from the root to that node's parent, and on entry the node's own character is appended. Every leaf is therefore visited exactly once with `path` equal to its root-to-leaf characters, so `candidate` is exactly that leaf-to-root string. `ans` keeps the minimum over all candidates seen so far, and the sentinel `"{"` is larger than any string beginning with a letter, so the first leaf always replaces it. When the traversal ends, `ans` is the smallest leaf-to-root string - and null children are no-ops, so a node with a single child is correctly not treated as a leaf.

## Complexity

- **Time:** `O(sum of depths of all leaves)` - each leaf reverses and compares a string of its depth, `O(n log n)` for a balanced tree and `O(n^2)` in the worst case (a long trunk ending in many leaves).
- **Space:** `O(h)` for the path and answer, where `h` is the height, `O(n)` worst case.

## Edge cases

- A single node: it is a leaf, so the answer is its one character.
- A node with one child is not a leaf and never produces a candidate.
- Two leaves spelling the same string: the strict comparison keeps either.
- Prefix rule: `"ab"` beats `"aba"`, which ordinary string comparison already gives.
- Value 0 maps to `'a'`, value 25 to `'z'`.
- All-`'z'` paths: `"zzz"` is still smaller than the sentinel `"{"`.
