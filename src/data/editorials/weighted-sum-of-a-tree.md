You are given a tree as a `parent` array rooted at node 0 (`parent[0] = -1`) and node values, and every node at depth `d` (root has depth 1) contributes `nums[i] * (h - d + 1)`, where `h` is the tree's height. With `n` up to 10^5, two things bite: every weight depends on `h`, which is unknown until all depths are known, and a recursive DFS over a 10^5-node chain can exhaust the call stack.

## The key observation

Split the weight algebraically:

$$nums[i] \cdot (h - d + 1) = nums[i] \cdot (1 - d) + nums[i] \cdot h.$$

The first term depends only on the node's depth; the second is linear in `h` and factors out of the whole sum, so the total equals `h * sum(nums)` plus a depth-only term that a single traversal can accumulate. The height is never needed per node - it appears once, at the end.

## Approach

- Build children lists from `parent`: for `i >= 1`, append `i` to `g[parent[i]]`.
- BFS from the root level by level, with the level counter `d` starting at 1.
- For each node at level `d`, add `nums[i] * (1 - d)` to the answer.
- When the queue empties, `d` is the height `h`; add `d * sum(nums)`.

```text
g = [[] for each node]
for i in 1..n-1:
    g[parent[i]].append(i)
ans = 0; q = [0]; d = 0
while q non-empty:
    d += 1
    nq = []
    for i in q:
        ans += nums[i] * (1 - d)
        nq.extend(g[i])
    q = nq
ans += d * sum(nums)
return ans
```

BFS visits every node exactly once, at a level equal to its depth: levels count nodes on the root path, matching the definition of depth. The split means the depth-dependent part is accumulated exactly during the traversal and the `h`-dependent part is added once with the final height, so every node's weight is reproduced in full. Because the traversal is an explicit queue rather than recursion, a 10^5-node chain costs no stack; the TypeScript reference also switches to BigInt since intermediate sums can reach about 10^16.

## Complexity

- **Time:** `O(n)` - each node is enqueued once and every parent edge is scanned once.
- **Space:** `O(n)` for the adjacency lists and the queue.

## Edge cases

- Single node: `h = 1`, the answer is `nums[0]`.
- Chain of 10^5 nodes: the deepest node sits at depth `h` and contributes `nums[i] * h`; BFS holds one level at a time.
- Star tree: the root is at depth 1 and every leaf at depth 2.
- Values up to 10^6 with `n` up to 10^5: totals reach about 10^16, so use 64-bit integers or BigInt.
- Depth counting starts at 1 for the root, so the level counter must start at 1, not 0.
