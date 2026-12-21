Return the mean value of the nodes at each depth of a binary tree. There can be $10^4$ nodes with values up to $2^{31}-1$: the sum for one level can reach about $2\cdot 10^{13}$, which overflows 32-bit integers, so accumulation must be 64-bit or floating point. The naive traps are a DFS that forgets which level a node belongs to, and an `int` sum that silently wraps on a wide level of large values.

## Approach

Breadth-first search with a queue. At the top of each iteration the queue holds exactly one level, so snapshot its size `n`. Pop exactly `n` nodes, accumulating their values in a 64-bit sum and appending their children to the back of the queue - those children form the next level. Append `sum / n` as a floating-point average and continue until the queue is empty. Taking the size before the inner loop is essential; otherwise the newly added children would be counted as part of the current level.

```text
queue = [root]
ans = []
while queue is not empty:
    n = queue.size
    sum = 0
    repeat n times:
        node = queue.pop_front()
        sum += node.val
        if node.left:  queue.push_back(node.left)
        if node.right: queue.push_back(node.right)
    ans.append(sum / n)
return ans
```

By induction, at the start of each outer iteration the queue contains exactly the nodes of the next unprocessed level, in left-to-right order. The inner loop removes exactly those `n` nodes and enqueues exactly their children, which are precisely the following level. Hence the accumulated sum is that level's sum and the appended quotient is its average. Every node is enqueued and dequeued once, so every level is reported exactly once.

## Complexity

- **Time:** $O(N)$ - each node is visited once.
- **Space:** $O(W)$ for the queue, where $W$ is the maximum level width (up to about $N/2$, so $O(N)$ in the worst case).

## Edge cases

- A single node: one level, whose average is its value.
- A skewed tree: every level has width one.
- Negative values: use floating-point division, not integer truncation.
- Large values or a very wide level: the sum must be 64-bit.
- Levels of different sizes: each average divides by its own level count.
- The constraints guarantee at least one node, so there is no empty-tree case.
