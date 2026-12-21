`n` cities are connected by undirected highways, each with a toll. You have `discounts` coupons; each coupon halves (integer division) the toll of one highway crossing, at most one coupon per highway. Return the minimum total cost to travel from city `0` to city `n - 1`, or `-1` if they are disconnected.

The naive trap is to run ordinary Dijkstra for the cheapest route and then discount its most expensive edges. That is wrong twice over: the best route when discounts are available may deliberately detour to an expensive edge, and spending a coupon on a cheap edge can save the expensive one for later. The interaction between route choice and coupon assignment is the whole problem.

## The key observation

The configuration that matters at any moment is `(city, coupons used)`, not just the city. Model it as an expanded graph: for each highway `(i, j, v)` and each `k`, add `(i, k) -> (j, k)` with weight `v` and `(i, k) -> (j, k+1)` with weight `v // 2`. A path in this graph corresponds exactly to a route plus a choice of which crossings are discounted, and its weight is the real cost. Then it is a shortest-path problem with non-negative weights.

## Approach

The reference runs Dijkstra over the states:

- `dist[i][k]` starts at infinity; the heap starts with `(0, 0, 0)` - cost, city, coupons used.
- Pop the cheapest state. Skip it if `k > discounts` or if it is stale (`dist[i][k] <= cost`).
- If the city is `n - 1`, return the cost immediately: Dijkstra pops states in non-decreasing cost, so this is optimal.
- Otherwise settle it and push both transitions for every highway: `(cost + v, j, k)` and, when `k < discounts`, `(cost + v // 2, j, k + 1)`.

If the heap empties without reaching `n - 1`, return `-1`.

```text
dist = (n x (discounts+1)) infinity
dist[0][0] = 0
heap = [(0, 0, 0)]                  # (cost, city, used)
while heap not empty:
    (cost, i, k) = pop min
    if cost > dist[i][k]: continue
    if i == n-1: return cost
    for (j, v) in graph[i]:
        if cost + v < dist[j][k]:
            dist[j][k] = cost + v;       push (cost + v, j, k)
        if k < discounts and cost + v//2 < dist[j][k+1]:
            dist[j][k+1] = cost + v//2;  push (cost + v//2, j, k+1)
return -1
```

The state graph mirrors reality one to one: every route with a coupon assignment maps to a path of the same cost, and every path decodes to a valid route (coupons are only counted when used, never more than `discounts`). Dijkstra's correctness on non-negative weights then gives the minimum.

## Complexity

- **Time:** $O(m \cdot d \cdot \log(n d))$ where $d = \text{discounts} + 1$ - each state is settled once and relaxes both options per incident highway.
- **Space:** $O(nd + m)$ for the distance table, heap and graph.

## Edge cases

- `discounts = 0`: degenerates to plain Dijkstra.
- A toll of `0`: both transitions cost `0`; spending a coupon there is harmless.
- More coupons than highway crossings: extras are simply unused.
- Disconnected cities: the heap empties and returns `-1`.
- Odd tolls round down when halved, as specified.
