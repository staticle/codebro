Traverse a binary tree level by level, alternating direction: odd levels (1-indexed) go left to right, even levels right to left. While traversing a level, stop immediately before the first node that violates the condition - no left child at odd levels, no right child at even levels - and only the nodes processed before the stop contribute to the level sum. With up to `10^5` nodes, the traps are summing whole levels, or letting the stopping condition abort the whole traversal: the next level must still be queued from every node of the current one.

## The key observation

The stop test looks at only one node's next child in the traversal direction, while the queue for the next level is built from the children of every node in the current level. So the walk and the queue construction are independent: a level can contribute `0` to the answer and still feed the next level.

## Approach

Run BFS with a queue holding the current level in left-to-right order. Each round: enqueue the left then the right child of every node; then walk the level forward (odd levels) or backward (even levels); before adding a node's value, check that its left child (forward walk) or right child (backward walk) exists, and break at the first missing one. Append the level's sum, flip the direction, and continue while the queue is non-empty.

```text
ans = []
q = [root]; leftToRight = true
while q not empty:
    nq = []
    for node in q:
        if node.left: nq.append(node.left)
        if node.right: nq.append(node.right)
    m = len(q); s = 0
    for i in 0..m-1:
        node = q[i] if leftToRight else q[m-1-i]
        child = node.left if leftToRight else node.right
        if child == null: break
        s += node.val
    ans.append(s)
    leftToRight = not leftToRight
    q = nq
return ans
```

Correctness: the invariant is that `q` always holds exactly the nodes of one level in left-to-right order, which BFS preserves by enqueueing children level by level; reversing the walk on even levels realizes right-to-left processing. The break implements "stop immediately before the first violating node", so the sum covers exactly the processed nodes. Nodes after the stop are skipped for the sum, but their children were already queued in the first pass, so deeper levels are unaffected and traversal continues until the tree is exhausted.

## Complexity

- **Time:** `O(n)` - each node is enqueued, dequeued, and checked once.
- **Space:** `O(n)` for the two queues at the widest level.

## Edge cases

- A single leaf root: level 1 stops at the root (no left child), so the answer is `[0]`.
- Negative values: sums can be negative or zero; a zero level still appends `0`.
- A level whose first node violates the condition contributes `0` while its children still propagate to the next level.
- The direction alternates strictly with the level number, starting left to right at level 1.
