Return a binary tree's levels top to bottom, alternating direction: the first level left to right, the second right to left, the third left to right again. The trap is reversing the child enqueue order to "flip" a level - that scrambles which nodes end up where in all later levels. The traversal must stay an ordinary left-to-right BFS; only the emitted list flips.

## Approach

Level-order BFS with a size snapshot, then reverse odd-indexed levels.

1. Enqueue the root (an empty tree returns `[]`).
2. For each level, pop exactly `queue.size()` nodes, collecting values and enqueuing non-null children left then right.
3. If the level index is odd, reverse the collected list.
4. Append it to the answer.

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
    if len(ans) is odd: reverse(level)
    ans.push(level)
return ans
```

The same invariant as ordinary level order holds: at the start of each iteration the queue is exactly one level, left to right, and draining it enqueues exactly the next level in that order. The collected list is therefore the level in true left-to-right order; reversing it for odd indices produces the required right-to-left row and leaves the queue - and hence later levels - untouched. Inductively every row is correct.

## Complexity

- **Time:** `O(n)` - each node is enqueued, dequeued and possibly moved once.
- **Space:** `O(n)` for the queue and the output.

## Edge cases

- Empty tree: `[]`.
- Single node: `[[v]]`.
- A skewed tree: every level has one node, so reversal is invisible.
- An even number of levels: the last row is right to left.
- 1000 nodes: BFS avoids any recursion-depth concern.
