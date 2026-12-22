From spring `i` one press sends the ball to spring `i + jump[i]`, or to any spring to the left, and reaching past `n-1` wins. This is shortest path in an unweighted graph, so BFS is the right tool; the naive trap is expanding the "anywhere left" edges one by one from every position, which is $O(n^2)$ for $n = 10^6$. The left edges are massively shared, and that sharing can be exploited.

## The key observation

A left move can reach every unvisited position below `i` in a single press, and once a position has been enqueued there is never a reason to consider it again - BFS already reached it with no more presses. Keep `mx`, the smallest index not yet enqueued: from `i` the unvisited left neighbours are exactly `[mx, i-1]`, after which `mx` becomes `i + 1`. Across the whole run `mx` only moves right, so all left expansions together cost $O(n)$.

## Approach

Level-order BFS from spring `0`; leaving the machine is the target.

```text
vis[0] = true, mx = 1, queue = [0], presses = 0
while queue is not empty:
    for each i in the current level:
        if i + jump[i] >= n: return presses + 1
        enqueue i + jump[i] if unvisited
        for j in mx .. i-1:
            if not visited: mark and enqueue j
        mx = max(mx, i + 1)
    presses += 1
```

BFS on an unweighted graph dequeues vertices in non-decreasing distance, so the first position that can exit gives the minimum number of presses, `presses + 1`. The only deviation from plain BFS is skipping visited left neighbours, which cannot change distances: a visited `j` was already reached in an earlier (or current) level, so offering it again would only add a non-improving path. The `mx` pointer guarantees every unvisited `j < i` is offered exactly once over the entire run, so the compressed search explores exactly the unvisited part of the graph and returns the same shortest distance as the uncompressed BFS.

## Complexity

- **Time:** $O(n)$ - each spring is enqueued at most once and `mx` sweeps the array once.
- **Space:** $O(n)$ for the visited array and the queue.

## Edge cases

- `n = 1`: spring `0` exits immediately, answer `1`.
- `jump[i]` overshooting the end: the single `>= n` check handles it.
- `jump[i] >= 1` always, so the ball can always advance and the `-1` return is purely defensive.
- Spring `0` has no left moves: `mx` starts at `1`, so the loop range is empty.
- A position reached by a right jump before `mx` passes it: `vis` prevents a duplicate enqueue.
