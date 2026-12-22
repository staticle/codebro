Return the values of a binary tree in level order - top to bottom, left to right - as one flat array, for trees of at most 1000 nodes. Depth-first preorder is the trap: it matches level order only on degenerate trees. Another common slip is enqueuing null children and filtering them later.

## Approach

Breadth-first search with a FIFO queue.

1. If the root is null, return an empty array.
2. Enqueue the root.
3. While the queue is non-empty, dequeue a node, append its value, and enqueue its non-null left and right children.

The reference loops level by level (`for n = queue.size()`), but with a flat output that grouping changes nothing; the plain loop yields the same sequence. No level bookkeeping is needed at all, because the answer is just the dequeue sequence.

```text
if root == null: return []
ans = []
q = queue([root])
while q not empty:
    node = q.pop_front()
    ans.push(node.val)
    if node.left: q.push_back(node.left)
    if node.right: q.push_back(node.right)
return ans
```

The invariant is that the queue holds the discovered nodes in non-decreasing depth, left to right within each depth. A node enters only when its parent leaves, and children are appended left then right behind every node of the current and earlier levels. Dequeue order is therefore exactly the required order, and each node is enqueued once because a tree gives it a single parent.

## Complexity

- **Time:** `O(n)` - each node enters and leaves the queue once.
- **Space:** `O(n)` for the queue (a level can hold about `n/2` nodes) plus the output. Using an array as the queue is fine only with a head index or a real deque; shifting off the front would make each pop linear.

## Edge cases

- Empty tree: returns `[]`.
- Single node: returns `[v]`.
- Left- or right-skewed chain: the queue never holds more than two nodes.
- Complete tree: a level is emitted in left-to-right order.
- A node with only one child: the missing child is simply not enqueued.
