Values in the tree are unique and both `x` and `y` exist; decide whether their nodes are cousins, meaning same depth but different parents. The naive trap is checking only depth - siblings share a depth but are not cousins - or only that the nodes lie in different subtrees of the root, which says nothing about depth. The constraint that matters is uniqueness of values: each node can be recorded unambiguously, so one BFS level by level, carrying each node's parent, is enough.

## Approach

- Put `(root, null)` in a queue.
- Process the tree level by level, tracking the current `depth`.
- For each popped `(node, parent)`: if `node.val == x` record `(dx, px)`, and if it is `y` record `(dy, py)`; then enqueue both children with `node` as their parent.
- After the traversal, return `dx == dy and px != py`.

```text
q = [(root, null)]
d1 = d2 = 0
p1 = p2 = null
depth = 0
while q not empty:
    for each (node, parent) in the current level:
        if node.val == x: d1, p1 = depth, parent
        if node.val == y: d2, p2 = depth, parent
        enqueue (node.left, node), (node.right, node)
    depth += 1
return d1 == d2 and p1 != p2
```

BFS visits nodes in non-decreasing depth and the level counter equals each node's true depth (the root is at 0), so the recorded depths are exact; the recorded parent is the immediate parent. Because values are unique and `x != y`, each of the two nodes is recorded exactly once. Two nodes are cousins exactly when their depths are equal and their parents differ, which is precisely the returned conjunction - siblings fail the second condition, and nodes at different depths fail the first.

## Complexity

- **Time:** `O(n)` - each node is enqueued and dequeued once.
- **Space:** `O(w)` for the queue, where `w` is the maximum width, `O(n)` worst case.

## Edge cases

- Siblings: same depth, same parent, so `false`.
- Nodes in different subtrees at different depths: `false`.
- `x` is the root: its depth is 0, and `y` cannot share it, so `false`.
- Same depth under different parents: `true`.
- A skewed tree has one node per level, so no pair can be cousins.
- The values are unique, so testing both `x` and `y` independently is unambiguous.
