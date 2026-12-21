We need the smallest level whose node values sum to the maximum, with the root at level 1. Sums can be negative (values go down to $-10^5$), and several levels can tie. The naive traps are a DFS that forgets which level a node belongs to, and updating the answer with `>=` instead of `>`, which would report the deepest tied level instead of the smallest.

## Approach

- Put the root in a queue and number levels starting at 1.
- For each level, record the queue size before processing it; that many nodes belong to the current level.
- Pop exactly that many nodes, add their values to a running sum, and enqueue their non-null children.
- If the level sum is strictly greater than the best so far, remember the sum and the level number.
- Return the remembered level after the queue empties.

```text
q = [root]; level = 1; best = -infinity; ans = 1
while q not empty:
    s = 0
    for each of the q.size() nodes at this level:
        node = q.pop()
        s += node.val
        push node.left and node.right if present
    if s > best:
        best = s; ans = level
    level += 1
return ans
```

BFS processes the tree layer by layer, so the nodes popped in one iteration are exactly the nodes of one level and their children are exactly the next level - every level is summed once, in increasing order. Keeping the answer only on a strict improvement means the first level reaching a given maximum is the one recorded, which is the smallest such level. After the last level, the recorded pair is the maximum sum together with its minimum level.

## Complexity

- **Time:** $O(n)$ - each node is enqueued and popped once.
- **Space:** $O(w)$ for the queue, where $w$ is the maximum level width (up to $O(n)$).

## Edge cases

- A single node: level 1 is returned.
- Negative values: the best sum must start below any possible sum, at $-\infty$ (or `INT_MIN`), not 0 - an all-negative tree would otherwise report level 1 incorrectly.
- Ties between levels: the strict comparison keeps the smaller level.
- A left- or right-skewed chain has one node per level, so the level of the deepest positive node wins.
- Node counts up to $10^4$ and values up to $10^5$ keep level sums within $10^9$, comfortably inside 32 bits.
