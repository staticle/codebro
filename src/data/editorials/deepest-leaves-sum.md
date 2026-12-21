Given the root of a binary tree, return the sum of the values on the deepest level. The tree can hold up to `10^4` nodes. The naive traps are summing every leaf (leaves live at different depths) or running a DFS to find the maximum depth and then a second traversal to add values at that depth - correct, but two passes and easy to get wrong. A level-order traversal computes the answer in one pass by construction.

## Approach

- Initialize a queue with the root.
- While the queue is non-empty, reset the running sum to zero.
- For every node currently in the level (exactly the queue's size), add its value to the sum and enqueue its children.
- When the loop ends, the sum holds the total of the last level processed, which is the deepest one.
- Return it.

```text
q = [root]; ans = 0
while q not empty:
    ans = 0
    for each node in the current level of q:
        ans += node.val
        if node.left: q.push(node.left)
        if node.right: q.push(node.right)
return ans
```

BFS visits nodes in non-decreasing depth: all nodes of depth `d` are dequeued before any node of depth `d + 1`, because children are appended behind the current level. Resetting `ans` at the start of each level discards shallower totals, so after the final level `ans` is exactly the sum of the deepest level. Every node at the maximum depth in a tree has no children - if it had one, that child would be deeper - so the deepest level consists precisely of the deepest leaves, matching the problem's definition. The queue holds at most one level at a time, which bounds memory by the tree's width rather than its size.

## Complexity

- **Time:** `O(n)` - each node is enqueued, dequeued and added exactly once.
- **Space:** `O(w)` for the queue, where `w` is the maximum number of nodes on one level; `O(n)` in the worst case for a complete tree.

## Edge cases

- A single node: the loop runs once and returns its value.
- A skewed tree: each level has one node and the final one wins.
- All leaves on the same level: identical to a two-pass depth solution.
- Node values are positive (`1..100`), so no cancellation concerns.
- Depth is not needed explicitly, so no integer depth bookkeeping is required.
