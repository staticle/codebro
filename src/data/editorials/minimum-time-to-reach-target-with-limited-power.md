A signal starts at `source` with `power` units and walks a directed graph. Leaving node `u` consumes `cost[u]` power - the signal must arrive with at least that much - and each edge takes `t` seconds. Return the minimum time to reach `target` and, among all minimum-time paths, the maximum remaining power. Here `n <= 1000`, `power <= 1000`, and `t` reaches `10^9`. Plain Dijkstra over time alone ignores power; Dijkstra over power alone ignores time; both must live in the state.

## The key observation

Power only decreases and is charged per node when leaving, so `(node, remaining power on arrival)` is a complete state: `dist[u][p]` is the minimum time to be at `u` with `p` power left. That is at most `n * (power + 1)`, about `10^6`, states.

## Approach

- Seed `dist[source][power] = 0`; every other state starts at infinity.
- A priority queue keyed by `(time, -power)`: the negated power makes the heap pop the larger remaining power first among equal times.
- Pop `(d, p, u)`. If `u == target`, return `[d, p]`. Skip if `d > dist[u][p]` (stale) or `p < cost[u]` (cannot leave).
- Pay the departure cost: `p -= cost[u]`. For each outgoing edge `(v, t)`, relax `dist[v][p]` with `d + t` and push.
- Queue exhausts: return `[-1, -1]`.

```text
dist = [[INF] * (power + 1) for _ in range(n)]
dist[source][power] = 0
pq = min-heap of (time, -power, node), seeded with (0, -power, source)
while pq not empty:
    d, negp, u = pq.pop()
    p = -negp
    if u == target: return [d, p]
    if d > dist[u][p] or p < cost[u]: continue
    p -= cost[u]
    for v, t in adj[u]:
        if d + t < dist[v][p]:
            dist[v][p] = d + t
            pq.push((d + t, -p, v))
return [-1, -1]
```

Edge times are at least 1, which makes the tie-break airtight: every state `(target, p)` with minimum time `d` has a predecessor of time less than `d`, and all states of smaller time are popped before any state of time `d` - so by the time the first target state pops, every minimum-time target state is already in the queue, and the `(time, -power)` order pops the one with the largest remaining power first. Dijkstra's invariant supplies the minimum-time half: the expanded graph has non-negative weights, and stale pops are discarded by the `dist` check.

## Complexity

- **Time:** `O(power * E log(n * power))` - each state relaxes its node's outgoing edges.
- **Space:** `O(n * power)`.

## Edge cases

- `source == target`: `[0, power]` on the very first pop.
- Power too low to leave any reachable node: `[-1, -1]`.
- Target unreachable: `[-1, -1]`.
- Several minimum-time paths: the tie-break returns the largest surviving power.
- Times up to `10^9` over long walks: accumulate in 64-bit integers.
