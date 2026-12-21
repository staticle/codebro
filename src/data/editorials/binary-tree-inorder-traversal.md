Inorder traversal visits a binary tree's nodes in the order left subtree, root, right subtree, and we return the list of values. The recursive solution is almost trivial; the interesting part is the follow-up asking for an iterative one. A common mistake is to visit the root before descending left, or to push right children eagerly without tracking whether a node's left side has been handled.

The reference solution keeps it simple with a recursive depth-first walk. An explicit stack reproduces exactly the same order and avoids recursion depth entirely.

## Approach

For the recursive version, `dfs(node)` does nothing on null, otherwise recurses into the left child, appends the node's value, then recurses into the right child. The result list is shared across calls.

```text
ans = []
dfs(node):
    if node == null:
        return
    dfs(node.left)
    ans.append(node.val)
    dfs(node.right)
dfs(root)
return ans

# iterative equivalent
ans = []; stack = []; node = root
while node != null or stack not empty:
    while node != null:
        stack.push(node)
        node = node.left
    node = stack.pop()
    ans.append(node.val)
    node = node.right
return ans
```

The iterative equivalent makes the call stack explicit: descend the left spine pushing each node onto a stack; when a null is reached, pop a node, visit it, and continue with its right child. The stack always holds the ancestors whose left subtrees have been fully visited but whose own value (and right subtree) is pending.

Correctness by induction on the subtree: for any node, `dfs` first emits the inorder traversal of its left subtree, then the node, then that of its right subtree. That is precisely the definition of inorder, and null contributes nothing. In the iterative form, the invariant is that the stack contains exactly the nodes on the path from the root whose left subtree is finished but whose value is not yet emitted, in bottom-to-top order; popping gives the next node in inorder, and moving to its right child continues the same invariant. Both versions therefore produce the same sequence.

## Complexity

- **Time:** `O(n)` - each node is entered and left once, and each value appended once.
- **Space:** `O(h)` for the recursion or the stack, where `h` is the height; `O(n)` worst case for a completely skewed tree, `O(log n)` when balanced. The output list is `O(n)`.

## Edge cases

- Empty tree: returns `[]`; the loop condition is false immediately in the iterative form.
- A single node: returns `[value]`.
- Left-skewed tree: the stack grows to `n`, and values come out in descending depth order.
- Right-skewed tree: each node is popped and its right child pushed, one at a time.
- Duplicate or negative values: order depends only on position, not on value.
