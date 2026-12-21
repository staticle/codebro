Given the `root` of a binary search tree, return any balanced binary search tree holding the same node values, where balanced means the two subtrees of every node differ in depth by at most one.

The naive trap is rebalancing with rotations: AVL or red-black machinery is fiddly to get right under pressure, and the problem does not require preserving the tree's shape. A BST's values are already in the one order that matters.

## The key observation

An in-order traversal of a BST visits its values in sorted order. Once those values sit in a sorted array, the task becomes "build a balanced BST from sorted values", which has a direct recursive answer: the middle value must be the root, and the two halves become its subtrees.

## Approach

1. Run an in-order DFS over the input tree, appending each node's value to a list.
2. Rebuild from that list with `build(i, j)` over the inclusive index range `[i, j]`. If `i > j`, return null. Otherwise let `mid = (i + j) >> 1`, build the left subtree from `[i, mid - 1]` and the right from `[mid + 1, j]`, and return a new node with value `list[mid]` and those two subtrees.

```text
values = []
inorder(node):
    if node is null: return
    inorder(node.left)
    values.append(node.val)
    inorder(node.right)

build(i, j):
    if i > j: return null
    mid = floor((i + j) / 2)
    return Node(values[mid], build(i, mid - 1), build(mid + 1, j))

inorder(root)
return build(0, len(values) - 1)
```

An in-order walk of the rebuilt tree replays the sorted list in order, because the left subtree takes earlier positions and the right subtree later ones; a tree whose in-order walk is sorted is a BST. For balance, a range of length $L$ splits into a middle element plus ranges of length $\lfloor (L-1)/2 \rfloor$ and $\lceil (L-1)/2 \rceil$. Subtree heights are monotone in length and grow by at most one per element, so the two heights differ by at most one at every node, by induction.

## Complexity

- **Time:** $O(n)$ - one traversal plus one node construction per value.
- **Space:** $O(n)$ for the value list, plus $O(h)$ recursion during the traversal ($h = n$ for a skewed tree) and $O(\log n)$ during the rebuild.

## Edge cases

- A single node: the list has one entry and the rebuild returns it.
- An already balanced tree: the chosen shape may differ from the input, but it is still balanced and holds the same values.
- A fully skewed tree (only right children): in-order is still sorted and the rebuild produces height $O(\log n)$.
- Duplicate values: in-order positions are preserved, so the rebuilt in-order walk still equals the original sorted multiset.
