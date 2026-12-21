Two binary trees are leaf-similar when their leaves, read left to right, form the same sequence. The order is the whole point: comparing the multiset of leaf values, or using level-order traversal, gives wrong answers when the same values appear in a different left-to-right order. The trees can differ in shape, so nothing about structure can be compared - only the leaf sequence. A single depth-first traversal that visits left before right emits leaves in exactly the required order.

## Approach

Write `collect(node, leaves)`: if the node is null, return; if it has no left and no right child, append its value and return; otherwise recurse into the left child and then the right. Run it on both trees to collect `l1` and `l2`, then compare the lists for equality. Collecting both is simplest; an early-exit variant could compare on the fly, but the reference builds the lists. In Java the leaf test is written compactly as `root.left == root.right`, which is true exactly when both children are null.

```text
collect(node, leaves):
    if node == null: return
    if node.left == null and node.right == null:
        leaves.append(node.val)
        return
    collect(node.left, leaves)
    collect(node.right, leaves)

l1 = []
l2 = []
collect(root1, l1)
collect(root2, l2)
return l1 == l2
```

By induction on the subtree, `collect` appends exactly the leaves of that subtree in left-to-right order: a leaf contributes itself, and an internal node contributes its left subtree's leaves before its right subtree's. So `l1` and `l2` are the two leaf sequences, and list equality is precisely the definition of leaf-similar. Two trees with different shapes but the same sequence compare equal; two trees with identical leaf values in a different order compare unequal.

## Complexity

- **Time:** `O(n1 + n2)` - every node of both trees is visited once.
- **Space:** `O(h1 + h2 + l1 + l2)` for the recursion stacks and leaf lists; `O(n1 + n2)` in the worst case.

## Edge cases

- Single-node trees: the leaf sequence is just the root value.
- Both trees a single node with the same value: returns true.
- Different shapes, same leaf order: returns true.
- Same leaf values in a different order: returns false.
- One tree is a leaf, the other has children: sequences differ in length or content, returns false.
- Node values may be 0, so the leaf test must use child pointers, never truthiness of the value.
- Up to 200 nodes per tree: the linear traversal is comfortable.
