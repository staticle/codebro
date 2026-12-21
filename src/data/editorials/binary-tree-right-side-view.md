The right side view is the rightmost node at every depth, top to bottom. The naive trap is to follow right children only: when a right subtree is shorter than its left sibling, the visible node at the deeper level lives in the left subtree - `[1,2,3,4,null,null,null,5]` sees `5` at depth 3, not anything on the right spine. Visibility is a per-level property, so the tree must be traversed level by level.

## Approach

Use breadth-first search with a queue. At the start of each level, the queue holds exactly that level's nodes, and the first one is the rightmost if children are enqueued right before left. Append that value to the answer, then pop the whole level, pushing each node's right child and then its left child. The next level is again ordered right to left.

```text
ans = []
if root == null: return ans
q = [root]
while q is not empty:
    ans.append(q.front().val)
    for k in 0..q.size - 1:
        node = q.pop_front()
        if node.right: q.push_back(node.right)
        if node.left: q.push_back(node.left)
return ans
```

The invariant: at the start of each outer iteration, `q` contains exactly the nodes of one depth in right-to-left order. The front is therefore the node visible from the right, and it is recorded. The inner loop removes exactly those nodes and appends their children right-first, so the invariant holds for the next depth. Since depths are processed from zero upward, the answer is ordered top to bottom, and every level contributes exactly one value.

A depth-first alternative visits the right child before the left and records a node the first time a new depth is reached (`depth == ans.length`). It uses `O(h)` stack instead of a queue, but the BFS above is the reference and directly mirrors the "standing on the right" picture.

## Complexity

- **Time:** `O(n)` - every node is enqueued and dequeued once.
- **Space:** `O(w)` for the queue, where `w` is the maximum level width; `O(n)` in the worst case (a complete level).

## Edge cases

- Empty tree: returns `[]`.
- Single node: returns `[root.val]`.
- A left-skewed tree: every level has one node, all of them left children; returns the whole path.
- A right subtree shorter than its left sibling: the deeper visible nodes come from the left subtree, which the BFS handles naturally.
- Node values may be negative; visibility does not depend on value.
