Given a binary tree, return the leftmost value in its last (deepest) row. The naive trap is a depth-first search that tracks the maximum depth but not the left-to-right order: a node first reached at the deepest level is not necessarily the leftmost one unless the traversal visits children left before right and updates only on strictly greater depth. Level-order traversal has a cleaner invariant: the first node of each row is its leftmost node, so the last such first node is the answer.

## Approach

The reference solution uses a queue and processes one full level at a time:

- Push the root.
- While the queue is non-empty, record the value at the front as `ans`, then pop exactly the current level's worth of nodes, pushing each node's left child before its right child.
- Return `ans`, which the final iteration leaves equal to the first value of the deepest row.

```text
q = queue containing root
ans = 0
while q is not empty:
    ans = value of q.front()
    for i in 1..size of q:
        node = q.pop()
        if node.left: q.push(node.left)
        if node.right: q.push(node.right)
return ans
```

The invariant is that at the start of each outer iteration the queue contains exactly one level of the tree, in left-to-right order. It holds for the root, and each iteration consumes that level in order while appending the next level, left child before right child, so the next level is also in left-to-right order. The front of the queue is therefore the leftmost node of the current level, and `ans` is overwritten with it before the level is consumed. After the last iteration, `ans` is the leftmost value of the last row.

## Complexity

- **Time:** `O(n)` - every node is pushed and popped once.
- **Space:** `O(w)` - the queue holds at most one level, where `w` is the maximum width, up to `O(n)`.

## Edge cases

- A single node: returns its value.
- A right-skewed tree: the deepest row can contain only a right child, and it is still the correct leftmost value.
- Negative values, including the minimum 32-bit integer: `ans` is always overwritten with a real node value before being read, so the initial `0` never leaks into the answer.
- A full last row: the first node of that row wins, not the largest.
