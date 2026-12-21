Given a BST and a floating-point target, return the value in the tree closest to the target, breaking ties toward the smaller value. The naive trap is visiting every node - $O(n)$ - even though the BST ordering tells us which half cannot possibly improve the answer. With up to $10^4$ nodes, the difference between one root-to-leaf path and the whole tree is worth taking.

## Approach

Descend from the root, keeping the best value `ans` and its distance `diff`. At each node, compute `d = |node.val - target|`; replace the best when `d < diff`, or when `d == diff` and the node's value is smaller (the tie-break). Then move left if `target < node.val`, right otherwise, and continue.

The reference implements this recursively, reassigning the node to the chosen child and calling itself; the recursion depth is the tree height. An iterative loop is the same walk, and the pseudocode below drops the recursion:

```text
ans = root.val
diff = infinity
node = root
while node is not null:
    d = |node.val - target|
    if d < diff or (d == diff and node.val < ans):
        ans = node.val
        diff = d
    node = target < node.val ? node.left : node.right
return ans
```

The descent is safe because the discarded subtree is strictly worse. If `target < node.val`, every value in the right subtree is greater than `node.val`, hence farther from the target than `node.val`, which was already measured; symmetrically, if `target >= node.val`, every left-subtree value is smaller than `node.val` and farther. So no discarded subtree can contain a closer value, or even a tie, and the visited path contains an optimum. Among the measured values the update rule keeps the minimum distance and, on equal distance, the minimum value - exactly the required tie-break.

## Complexity

- **Time:** `O(h)` where `h` is the tree height - `O(log n)` when balanced, `O(n)` in the worst case.
- **Space:** `O(h)` for the recursion stack; the iterative form is `O(1)`.

## Edge cases

- A single node: its value is returned.
- Target below the minimum or above the maximum: the walk ends at that extreme, which is closest.
- An exact hit: distance zero is unbeatable, though the walk still continues and changes nothing.
- A tie between two symmetric values, as in `root = [2, 1]`, `target = 1.5`: the smaller value `1` wins.
- Negative targets are allowed; distances use the absolute difference.
