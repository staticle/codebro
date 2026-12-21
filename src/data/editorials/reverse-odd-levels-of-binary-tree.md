In a perfect binary tree, reverse the values at every odd level (the root's level is 0). The traps: reversing nodes by rearranging children would change the tree's shape, which is not asked; and reversing a level means mirroring its value sequence, not sorting it or swapping subtrees. Since the tree is perfect, every level is full, so level lengths are powers of two and symmetric pairs always exist.

## Approach

Do a breadth-first traversal level by level, remembering the level index. For each level, pop exactly the number of nodes currently in the queue, push their children, and collect the nodes themselves. On odd levels, swap values between the collected list's two ends moving inward - that reverses the level's values in place and leaves the structure untouched. Return the root.

```text
q = [root]
level = 0
while q not empty:
    nodes = []
    for _ in range(len(q)):
        node = q.pop_front()
        if level is odd: nodes.append(node)
        if node.left: q.push_back(node.left)
        if node.right: q.push_back(node.right)
    l = 0
    r = len(nodes) - 1
    while l < r:
        swap(nodes[l].val, nodes[r].val)
        l += 1
        r -= 1
    level += 1
return root
```

The BFS invariant is that each outer iteration processes exactly one level, left to right, because children are pushed in left-then-right order and the queue's size is snapshotted first. On an odd level the collected list is the level in order, and pairwise swapping from the ends produces exactly the reversed sequence; no node moves and no child pointer changes. Even levels are not collected, so they are untouched. Repeating for every level reverses each odd level exactly once, and the returned root is the same tree object.

## Complexity

- **Time:** $O(n)$ - each node is enqueued, dequeued and possibly swapped once.
- **Space:** $O(w)$ for the queue and the level list, where $w$ is the maximum width ($n/2$ at the last level in the worst case).

## Edge cases

- Single node: no odd level, returned unchanged.
- Root with two children: level 1's two values swap.
- Perfect tree of depth `d`: every odd level is reversed, even levels untouched.
- Duplicate values: swaps are visually no-ops but still correct.
- The root's value never moves, since level 0 is even.
