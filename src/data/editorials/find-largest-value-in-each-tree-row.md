Given a binary tree, return the largest value in each row, ordered from the root's row downward. The naive traps are a DFS that indexes a result array by depth without handling rows that appear out of order, initializing each row's maximum to 0 - which fails on rows whose values are all negative - and forgetting the empty-tree case, where the answer is an empty array rather than a row of zeros. Level-order traversal groups the nodes by row for free.

## Approach

The reference solution runs a BFS with a queue and handles a full level per iteration:

- If the root is null, return an empty list.
- Push the root. For each level, seed the maximum with the first node's value, then pop exactly the current level's nodes, updating the maximum with each value and pushing children left before right.
- Append the level maximum and continue.

```text
ans = []
if root is null:
    return ans
q = queue containing root
while q is not empty:
    t = value of q.front()
    for i in 1..size of q:
        node = q.pop()
        t = max(t, node.val)
        if node.left: q.push(node.left)
        if node.right: q.push(node.right)
    ans.append(t)
return ans
```

The invariant is that each outer iteration processes exactly one row: the queue starts with only the root, and consuming the current size while pushing children puts exactly the next row in the queue. Seeding `t` with the first node's value instead of a constant means rows of negative values are handled correctly, and taking the maximum over every node of the row gives that row's answer. Rows are appended in top-to-bottom order, matching the required output order.

## Complexity

- **Time:** `O(n)` - each node is enqueued, dequeued and compared once.
- **Space:** `O(w)` - the queue holds at most one row, where `w` is the maximum width, up to `O(n)`.

## Edge cases

- Empty tree: return `[]`.
- Single node: its value is the only row maximum.
- All-negative rows: the first value seeds the maximum, so nothing is lost to a zero initializer.
- Extreme 32-bit values: comparisons use the full integer range.
- Rows of very different widths: each is handled independently by the size snapshot.
