We need the level of a binary tree with the smallest sum of node values, returning the lowest level on ties. The root is level 1, the tree can have $10^5$ nodes, and values reach $10^9$ - so a level sum can reach $10^{14}$ and overflow a 32-bit integer. A depth-first accumulation that forgets to reset per level, or an `int` accumulator, is the trap.

## The key observation

Level sums are naturally computed in breadth-first order: a queue processes nodes level by level, and because BFS visits levels top-down, the first level attaining a given sum is the lowest one. Keeping a running best and updating it only on a strictly smaller sum automatically preserves that level on ties.

## Approach

Push the root into a queue. For each level, read the queue's current size, pop exactly that many nodes, sum their values into a 64-bit accumulator, and enqueue their children. Compare the level sum with the best seen so far; if it is smaller, record the level. Return the recorded level when the queue empties.

```text
q = [root]
best = infinity
answer = 0
level = 1
while q not empty:
    total = 0
    for m = q.size down to 1:
        node = q.pop_front()
        total += node.val
        if node.left: q.push_back(node.left)
        if node.right: q.push_back(node.right)
    if total < best:
        best = total
        answer = level
    level += 1
return answer
```

The invariant is that at the start of each outer iteration the queue contains exactly the nodes of one level, in left-to-right order. The inner loop consumes precisely those nodes and pushes exactly the next level, so each level sum is computed once and completely. Strict `<` keeps the earliest - hence lowest - level when sums tie, and since every level is examined, the recorded level is the global minimum.

## Complexity

- **Time:** `O(n)` - each node enters and leaves the queue once.
- **Space:** `O(w)` for the queue, where `w` is the maximum level width (up to `O(n)` for a complete tree).

## Edge cases

- A single node: level 1 is returned.
- A skewed tree: each level holds one node, and the minimum among them wins.
- Ties between levels: the lowest level is returned because of the strict comparison.
- Large values: the sum must be 64-bit (Java `long`, Python arbitrary integers, JavaScript numbers up to $2^{53}$ which suffice here).
- A tree like `[5, null, 5, null, 5]` has equal sums on every level, so the answer is 1.
