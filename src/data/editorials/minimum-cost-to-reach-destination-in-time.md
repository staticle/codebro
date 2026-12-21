You must travel from city 0 to city n-1 through bidirected roads, each taking time, within `maxTime`, paying a passing fee every time you enter a city (the source and destination fees count). Minimize total fees, or return -1. The trap is single-criterion search: Dijkstra on fees may return a cheap path that is too slow, Dijkstra on time a fast path that is expensive, and "fastest path, then cheapest of that length" misses paths that trade a little time for a much lower fee. The graph has two independent resources, so the state must carry both.

## The key observation

`maxTime` is at most 1000: small enough to make time a first-class dimension of the state. Define `f[t][v]` as the minimum total fee over all walks from 0 to v whose total travel time is exactly `t`. That turns the problem into a layered DAG - layer `t` only depends on layers `t - w` for edge weights `w >= 1` - so one sweep per layer computes all states.

## Approach

- Initialize `f[0][0] = passingFees[0]` and everything else to infinity: a walk of time 0 is just standing at city 0, having paid its entry fee.
- For `t = 1..maxTime`, scan every edge `(x, y, w)`: if `w <= t`, relax `f[t][x]` from `f[t-w][y] + fee[x]` and `f[t][y]` from `f[t-w][x] + fee[y]`.
- Each edge is scanned once per layer and a layer only reads strictly earlier layers, so there is no chaining inside a layer and one pass over the edge list suffices.
- The answer is the minimum of `f[t][n-1]` over all `t <= maxTime` - arriving early is allowed - or `-1` if it stays infinite.

```text
f[0][0] = passingFees[0], everything else infinity
for t = 1 to maxTime:
    for each edge (x, y, w):
        if w <= t:
            f[t][x] = min(f[t][x], f[t - w][y] + passingFees[x])
            f[t][y] = min(f[t][y], f[t - w][x] + passingFees[y])
ans = min over t of f[t][n - 1]
return ans if ans is finite else -1
```

Invariant: after layer `t` is processed, `f[t][v]` is the exact minimum fee of a walk from 0 to v of duration exactly `t`. A walk of duration `t` has a last edge `(u, v, w)`; its prefix is a walk of duration `t - w` to `u`, which is optimal in `f[t-w][u]` by induction, and the relaxation adds `fee[v]`; conversely every relaxation corresponds to a real walk. Because `w >= 1` the prefix lives in a completed layer, so the order of edges inside the sweep cannot matter. Minimizing over durations is correct because arriving earlier than `maxTime` is allowed.

## Complexity

- **Time:** `O(maxTime * E)` - at most 1000 * 1000 relaxations.
- **Space:** `O(maxTime * n)` for the table, at most 10^6 entries.

## Edge cases

- No walk within `maxTime`: every `f[t][n-1]` is infinite, return `-1`.
- A direct edge `0 -> n-1`: handled in layer `w`.
- Parallel edges between the same cities: each is relaxed independently, the best one wins naturally.
- Revisited cities: allowed by the model, fees accumulate; with positive fees a cycle never helps, but the DP does not need to forbid it.
- `n = 2`: the only useful edge is the direct one.
- Edges with `w > maxTime` are never usable and are skipped by the guard.
- The source fee is counted once at time 0; a city's fee is added each time an edge enters it, matching "each time you pass through".
