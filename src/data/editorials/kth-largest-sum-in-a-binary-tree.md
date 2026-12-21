Given a binary tree, return the `k`-th largest sum among its levels, or `-1` if the tree has fewer than `k` levels. Nodes number up to $10^5$ with values up to $10^6$, so a level sum can reach $10^{11}$ - 32-bit integers overflow, which is one trap; another is mixing nodes from different levels into one sum, and a third is forgetting the `-1` case.

## Approach

Traverse breadth-first with a queue. At the start of each round the queue holds exactly one level, so record its size, pop that many nodes, accumulate their values while pushing their children, and store the level sum. Then sort the sums in descending order and return the `k`-th (index `k - 1`), or `-1` when fewer than `k` levels were collected.

```text
q = [root]
sums = []
while q not empty:
    sz = len(q)
    total = 0
    repeat sz times:
        node = q.pop_front()
        total += node.val
        if node.left:  q.push_back(node.left)
        if node.right: q.push_back(node.right)
    sums.push_back(total)
if len(sums) < k:
    return -1
sort sums descending
return sums[k - 1]
```

BFS visits nodes in non-decreasing depth, and the inner loop consumes exactly the `sz` nodes that were in the queue at the start of the round - all of one level - before any of their children, so each `total` is precisely one level sum. Sorting orders them totally, and the `k`-th element of the descending order is by definition the `k`-th largest, with duplicates counted as separate entries. If the tree has fewer than `k` levels the index would not exist, hence the explicit `-1`. Accumulating in 64-bit integers keeps sums of $10^5$ values of $10^6$ exact.

## Complexity

- **Time:** $O(n \log n)$ worst case - BFS is $O(n)$ and sorting up to $n$ level sums dominates; a size-`k` min-heap would instead give $O(n + L \log k)$ for $L$ levels.
- **Space:** $O(n)$ for the queue (a level can hold about half the nodes) and the sums list.

## Edge cases

- `k = 1`: the largest level sum, i.e. the maximum of the collected sums.
- Fewer than `k` levels: `-1` (for example a single chain with `k` larger than its depth).
- A skewed tree: one node per level, so the answer is the `k`-th largest node value.
- Duplicate level sums: each occurrence counts separately toward `k`.
- Large values: sums exceed 32 bits, so use `long long`/`long`.
- Nodes with a single child: only existing children are pushed.
