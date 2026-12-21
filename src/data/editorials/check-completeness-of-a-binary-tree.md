Given a binary tree, decide whether it is complete: every level except possibly the last is full, and the last level is filled from left to right. The naive trap is checking only level-by-level node counts - `[1,2,3,4,5,null,7]` has three nodes on the last level, but they are not left-packed because of the hole at position 6 - or computing height and node count alone, which also accepts trees with gaps. The reference solution uses the cleanest characterization: a tree is complete exactly when its breadth-first order contains no node after the first empty slot.

## The key observation

Breadth-first traversal that enqueues children - including null children - emits nodes in exactly the array representation used by LeetCode input: level order, left to right, with `null` placeholders for missing children. In that array, a complete tree has all nodes in one contiguous prefix followed only by nulls. A non-null entry appearing after a null means some node sits further right or deeper while an earlier position is empty, which is precisely what completeness forbids.

## Approach

Start a queue with the root. While the front of the queue is not null:

- Pop it, and push its left and right children, even when they are null.
- This keeps generating the full array representation, including placeholders.

When the front becomes null, stop generating. Now discard every leading null from the queue; if anything non-null remains behind them, the tree is not complete. Return whether the queue is empty after the drain.

```text
q = queue containing root
while q.front() is not null:
    node = q.pop()
    q.push(node.left)
    q.push(node.right)
while q is not empty and q.front() is null:
    q.pop()
return q is empty
```

## Correctness

The BFS emits positions in increasing array index. Suppose a non-null node appears after the first null at index `p`. Then index `q > p` holds a node while `p` is empty, meaning the node at `q` has an ancestor position that is missing - its parent chain occupies indices below `q` - so the last level is not left-packed or a level is skipped: the tree is incomplete. Conversely, if no non-null follows the first null, all nodes occupy indices `0..k-1` for some `k`, which is exactly the definition of a complete tree: each level full except the last, filled left to right. The queue may also end without any null while all nodes are non-null; then the drain leaves it empty and the answer is true, matching a perfect tree.

## Complexity

- **Time:** `O(n)` - each real node is popped once, and at most `n + 1` null placeholders are pushed and drained once.
- **Space:** `O(n)` for the queue - the last level can hold about half the nodes, plus placeholders.

## Edge cases

- Single node: its two null children are drained, queue empty - true.
- Only a left child: true; only a right child (`[1,null,2]`): the null precedes node 2 - false.
- A perfect tree: no null is ever popped before the queue empties - true.
- A left-skewed chain: each level has one leftmost node - true.
- A right-skewed chain: false from the first missing left child.
- A node with one child in the middle of the tree: the hole appears before the child's sibling positions - false.
