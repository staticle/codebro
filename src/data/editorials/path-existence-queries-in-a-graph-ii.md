Same graph as the easier version - an edge whenever two node values differ by at most `maxDiff` - but `nums` is not sorted and each query asks for the minimum number of edges between two nodes, or `-1` if they are disconnected. `n` and the number of queries reach `10^5`. The naive traps are a BFS per query, `O(q * n)`, or all-pairs shortest paths, `O(n^2)` memory.

## The key observation

Sort the nodes by value. From a node you can reach in one edge every node within `maxDiff`, so when you want to get as far as possible in one step you should always jump to the node with the largest value within reach - stopping earlier gains nothing. Greedy farthest-jumping therefore gives the fewest edges, and the jump function can be binary-lifted.

## Approach

1. Pair each value with its index and sort the pairs.
2. Sweep `l` from right to left, maintaining a pointer `r` at the farthest sorted position with `pairs[r].value - pairs[l].value <= maxDiff`. Set `f[u][0] = pairs[r].index` for `u = pairs[l].index` - the farthest node reachable in one edge; when nothing else is in range this is `u` itself, a self-loop.
3. Build `f[u][k] = f[f[u][k-1]][k-1]`: the node reached after `2^k` greedy jumps.
4. For a query, order the endpoints by value. Equal indices give 0; equal values at distinct nodes give 1 (the difference is 0). Otherwise walk `k` from high to low: if `value(f[i][k]) < value(j)`, take the jump and add `2^k` to the distance. If even one more jump stays below `j`, it is unreachable (`-1`); otherwise the distance is the count plus the final edge.

```text
pairs = sorted((nums[i], i) for i in 0..n-1)
r = n - 1
for l = n - 1 down to 0:
    while pairs[r].value - pairs[l].value > maxDiff:
        r -= 1
    u, v = pairs[l].index, pairs[r].index
    f[u][0] = v
    for k in 1..LOG-1:
        f[u][k] = f[f[u][k-1]][k-1]

for (i, j) in queries:
    if nums[i] > nums[j]: swap(i, j)
    if i == j: answer 0
    elif nums[i] == nums[j]: answer 1
    else:
        d = 0
        for k = LOG-1 down to 0:
            if nums[f[i][k]] < nums[j]:
                d += 2^k
                i = f[i][k]
        answer = d + 1 if nums[f[i][0]] >= nums[j] else -1
```

Invariant: after `t` greedy jumps from `i` you stand at the node with the maximum value reachable in `t` edges. One step is the farthest node within `maxDiff`, and that reach is monotone in the starting value, so taking the farthest first step can only help later steps - the chain dominates every other walk of the same length. Binary lifting composes those jumps, so the descending loop finds the largest `t` with reach `< nums[j]`; the answer is `t + 1` if one more edge reaches `j`, and `-1` otherwise.

## Complexity

- **Time:** `O((n + q) log n)` - sorting, the lifting table, and `O(log n)` per query.
- **Space:** `O(n log n)` for the table.

## Edge cases

- `i == j`: 0.
- Equal values at different nodes: 1, since the difference is 0.
- `maxDiff = 0`: only equal values connect; a self-loop marks isolation.
- An isolated node: its chain never moves, so the query correctly returns `-1`.
- `maxDiff` at least the full value range: the whole graph is connected and distances are at most `n - 1`.
