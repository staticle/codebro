Given a BST, a target, and `k`, return the `k` values closest to the target, in any order. The naive trap is collecting all values and sorting by distance, $O(n \log n)$, or maintaining a heap - when an inorder traversal already yields the values in sorted order, so the closest ones form a contiguous window. With up to $10^4$ nodes, a linear inorder pass with a bounded queue is simple and fast.

## Approach

Walk the tree inorder (left, node, right) while maintaining a queue of at most `k` values. At each node, after its left subtree:

- If the queue has fewer than `k` entries, append the value.
- Otherwise compare `|value - target|` with `|queue.front - target|`. If the new value is no closer, stop the traversal. If it is closer, pop the front and append the new value.

Then continue into the right subtree. At the end, the queue holds the answer.

```text
q = empty deque
inorder(node):
    if node is null: return
    inorder(node.left)
    if len(q) < k:
        q.push_back(node.val)
    else if |node.val - target| >= |q.front - target|:
        return
    else:
        q.pop_front()
        q.push_back(node.val)
    inorder(node.right)
inorder(root)
return list(q)
```

Inorder visits values in increasing order, so the queue is always an increasing window. When the new value is closer than the front, it displaces the front: every queued value lies between the front and the new value, and distance to a fixed target is unimodal, so none of them is farther than the front - the front is the farthest and safe to drop. When the new value is no closer than the front, then `target <= (front + new) / 2 < new`, and every later value `y >= new` has `|y - target| = y - target >= new - target >= front - target`: nothing later can enter the top `k`. The reference returns early there; the same test rejects the remaining ancestors as the recursion unwinds, so no later value is admitted.

By induction the queue holds the `k` closest values of the visited prefix; the pruning step never discards a value that could still belong, so at the end it holds the global answer.

## Complexity

- **Time:** `O(n)` in the worst case - each node is visited once, and pruning only removes work.
- **Space:** `O(h + k)` for the recursion stack of height `h` and the queue.

## Edge cases

- `k` equal to the node count: the queue never exceeds `k`, so every value is returned.
- One node with `k = 1`: that value.
- Target below all values: the `k` smallest; above all: the `k` largest.
- An exact target hit: distance zero wins immediately.
- The problem guarantees a unique set of `k` closest values, so ties need no special handling.
