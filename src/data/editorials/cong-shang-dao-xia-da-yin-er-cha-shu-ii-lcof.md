Return a binary tree's values grouped by level, each level left to right, for trees of at most 1000 nodes. A BFS that appends every dequeued value to one growing list is the trap - it produces the flat order of the previous problem, not rows. The grouping has to come from knowing where each level ends.

## Approach

Breadth-first search, but snapshot the queue size before draining a level.

1. If the root is null, return an empty array of levels.
2. Enqueue the root.
3. While the queue is non-empty, read `size = queue.size()`.
4. Pop exactly `size` nodes: collect their values into the current level and enqueue their non-null children.
5. Append the level to the answer.

The children pushed in step 4 belong to the next level; because the loop is bounded by the snapshot, they are never mixed into the current row.

```text
ans = []
if root == null: return ans
q = queue([root])
while q not empty:
    level = []
    for i in 1 .. q.size():
        node = q.pop_front()
        level.push(node.val)
        if node.left: q.push_back(node.left)
        if node.right: q.push_back(node.right)
    ans.push(level)
return ans
```

By induction on the level index: at the start of each outer iteration the queue contains exactly the nodes of one level, in left-to-right order - true initially for the root, and draining exactly that many nodes while appending children left then right leaves exactly the next level. The collected list is therefore the level in order, and the loop ends one iteration after the last level.

## Complexity

- **Time:** `O(n)` - every node is processed once.
- **Space:** `O(n)` for the queue and the output.

## Edge cases

- Empty tree: `[]`.
- Single node: `[[v]]`.
- Skewed tree: one one-element level per depth.
- Missing children: no empty rows are produced for them.
- 1000 nodes: recursion is not involved, so depth is no concern.
