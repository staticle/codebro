We are given the root of a full binary tree whose leaves hold `0` or `1` (false or true) and whose internal nodes hold `2` (OR) or `3` (AND), and we must evaluate it. The tree has at most 1000 nodes, so efficiency is not the issue - the trap is evaluation order. Flattening the tree into an array and scanning it in index order is wrong, because an internal node's result depends on both children being evaluated first; the correct order is bottom-up.

## The key observation

A full binary tree has a clean recursive structure: a node is either a leaf, whose value is the answer, or an operator with exactly two children. Evaluating left and right recursively and then applying OR or AND gives a post-order evaluation, which is exactly the dependency order - children before parents. Short-circuiting (`||` and `&&` in the reference) is a free bonus: an OR node can stop as soon as one child is true, an AND node as soon as one child is false.

## Approach

- If the node has no left child, it is a leaf: return `val == 1`.
- Recursively evaluate the left child.
- If the node's value is `2` (OR), return `left || right` - evaluating the right child only when the left is false.
- Otherwise the value is `3` (AND): return `left && right` - evaluating the right child only when the left is true.

```text
evaluate(node):
    if node.left is null:
        return node.val == 1
    if node.val == 2:
        return evaluate(node.left) or evaluate(node.right)
    else:
        return evaluate(node.left) and evaluate(node.right)
```

Correctness follows by structural induction on the tree. For a leaf, the value is `0` or `1` by the constraints, and the base case returns exactly its boolean meaning. For an internal node, the induction hypothesis says the recursive calls return the correct evaluations of the two subtrees, and applying OR for value `2` or AND for value `3` is exactly the definition of evaluating that node. Short-circuiting never changes the result: `x || y` and `x && y` have the same value whether or not `y` is evaluated.

## Complexity

- **Time:** `O(n)` for the full evaluation, at most one visit per node; short-circuiting can skip whole subtrees.
- **Space:** `O(h)` recursion stack, where `h` is the height - `O(n)` in the worst case for a skewed full tree.

## Edge cases

- A single leaf `[0]`: returns `false`.
- A single leaf `[1]`: returns `true`.
- An OR node with two false leaves: `false`.
- An AND node with two true leaves: `true`.
- Mixed nesting such as `[2, 1, 3, null, null, 0, 1]`: the AND node is false, so the root OR is true.
- Deeply nested trees: recursion depth follows the height, not the node count.
