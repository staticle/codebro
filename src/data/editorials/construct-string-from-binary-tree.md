Serialize a binary tree as a preorder string: each node's value, then its children in parentheses, omitting empty pairs except when a node has a right child but no left child. That exception is the whole difficulty. If you always omit empty pairs, `1(2)` could mean a left child `2` or a right child `2`, and the string would no longer map back to a unique tree; the `()` placeholder preserves the one-to-one correspondence.

## Approach

Recursive preorder with four cases:

- `null` returns the empty string.
- A leaf returns just `val`.
- If the right child is null, return `val + "(" + left + ")"` - the left pair is kept, and no right pair is needed.
- Otherwise return `val + "(" + left + ")(" + right + ")"` - both pairs are emitted, and the left one may be empty.

The null case returning `""` is exactly what produces `()` when a right child exists and the left does not.

```text
tree2str(node):
    if node is null: return ""
    if node.left is null and node.right is null: return str(node.val)
    if node.right is null:
        return str(node.val) + "(" + tree2str(node.left) + ")"
    return str(node.val) + "(" + tree2str(node.left) + ")(" + tree2str(node.right) + ")"
```

By structural induction on the tree, each subtree's string is the unique encoding that parses back to it. A leaf is bare, which is unambiguous. A node with only a left child gets exactly one pair, and a node with a right child gets two pairs in fixed order, with the first empty only when the left child is missing - the only ambiguity that could otherwise arise. Values are integers and cannot contain parentheses, so concatenation never creates a parsing conflict.

## Complexity

- **Time:** `O(n)` node visits for `n` nodes. The output has `O(n)` characters; with plain string concatenation the copying can make the worst case (a skewed chain) `O(n^2)`, and a `StringBuilder` keeps it `O(n)`.
- **Space:** `O(h)` for the recursion stack on height `h`, `O(n)` in the worst case, plus the output.

## Edge cases

- A single node returns `"1"`.
- A root with only a right child returns `"1()(2)"` - the empty pair is mandatory.
- A root with only a left child returns `"1(2)"`.
- `[1,2,3,4]` returns `"1(2(4))(3)"`.
- `[1,2,3,null,4]` returns `"1(2()(4))(3)"`.
- Negative values are fine; only the digits and the minus sign are emitted.
- A deep skewed tree stresses recursion depth, so an iterative version would be needed if the height bound were tighter.
