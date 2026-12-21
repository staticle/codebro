Return the node values of a binary tree grouped by depth, each level left to right. With at most 2000 nodes, any linear traversal fits the limits; the real constraint is bookkeeping, because the output is a list of levels rather than one flat stream.

The naive trap is a queue that mixes levels: pushing children while popping parents produces a correct flat order, but nothing marks where one level ends and the next begins. Depth-first recursion that writes into `result[depth]` also works, yet it depends on the call stack and must allocate rows on demand. Breadth-first search with a per-level size snapshot matches the shape of the answer directly.

## Approach

1. If the root is null, return an empty list.
2. Put the root in a FIFO queue.
3. While the queue is non-empty, read `n = queue.size()` - these are exactly the nodes of the current level.
4. Pop `n` nodes: append each value to a level list, and push its left child then its right child when present.
5. Append the level list to the answer.

The `n` snapshot is the whole trick: children pushed during this round land behind the current nodes and are processed in the next round.

```text
ans = []
if root == null: return ans
q = [root]
while q not empty:
    level = []
    for _ in range(q.size()):
        node = q.pop_front()
        level.append(node.val)
        if node.left: q.push_back(node.left)
        if node.right: q.push_back(node.right)
    ans.append(level)
return ans
```

Invariant at the top of each iteration: the queue holds exactly the nodes of one level, in left-to-right order. Initially it holds the root, level 0. Processing pops every node of that level, and pushing left before right preserves left-to-right order for the next level, which consists precisely of the children just pushed. Each iteration therefore appends one level in the correct order, and the number of iterations equals the tree's height.

## Complexity

- **Time:** `O(n)` - each node is enqueued, dequeued, and appended exactly once.
- **Space:** `O(w)` for the queue, where `w` is the maximum width (up to about `n/2` for a complete tree), plus `O(n)` for the output.

## Edge cases

- Empty tree: return an empty list.
- Single node: one level `[[root.val]]`.
- Skewed tree: every level has one node, and the queue never holds more than two.
- Negative values: nothing special, the traversal is value-agnostic.
