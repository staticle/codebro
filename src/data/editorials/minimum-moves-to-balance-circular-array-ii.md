A circular array of balances must be made non-negative, where one move transfers exactly `1` unit between adjacent people. With `n <= 1000` and balances up to `10^5` in magnitude, the number of units in play can reach `10^8`, so simulating moves is hopeless, and the familiar greedy that walks a line and fixes deficits from prefix sums does not apply: transfers may travel either way around the ring, and surplus people keep their extra units - nobody has to end at zero.

## The key observation

Each unit that crosses one adjacency costs exactly one move, so the total cost is the total number of adjacency hops. Choosing which surplus person funds which deficit, and along which side of the ring, is a minimum-cost assignment - a min-cost flow on the cycle.

## Approach

- If the total balance is negative the deficit can never be covered: return `-1`. If there are no negative balances, return `0`.
- Build a flow graph with a source and a sink: for `balance[i] > 0` add `source -> i` with capacity `balance[i]` and cost `0`; for `balance[i] < 0` add `i -> sink` with capacity `-balance[i]`; for every `i` add both ring edges `i -> (i + 1) % n` and `i -> (i - 1 + n) % n` with infinite capacity and cost `1`.
- Repeatedly run SPFA (Bellman-Ford with a queue) on the residual graph - reverse edges carry negative cost - find a shortest source-to-sink path, push the bottleneck amount of flow, and add `pushed * dist[sink]` to the cost.
- Stop once `total_deficit` units have flowed; return the accumulated cost.

```text
if sum(balance) < 0: return -1
deficit = sum(-x for x in balance if x < 0)
if deficit == 0: return 0
graph: source -> i (cap balance[i], cost 0) for surpluses
       i -> sink (cap -balance[i], cost 0) for deficits
       i <-> (i +/- 1) mod n (cap INF, cost 1)
cost = 0; flow = 0
while flow < deficit:
    run SPFA from source on residual graph (costs, negative reverses)
    if sink unreachable: break
    push = bottleneck along shortest path
    apply push along the path; cost += push * dist[sink]; flow += push
return cost if flow == deficit else -1
```

Any integral flow decomposes into units that each travel from one surplus person to one deficit person along the ring; a unit's path cost counts exactly the adjacencies it crosses, which are the moves it causes, and flow conservation forces every deficit to receive precisely its shortfall. So a feasible flow of value `deficit` is exactly a valid move plan, and its cost is the number of moves; min-cost flow returns the cheapest one. When the total is non-negative the surpluses cover the deficits and the infinite ring edges make every deficit reachable, so the augmentation always completes.

## Complexity

- **Time:** `O(A * n^2)` where `A` is the number of augmentations - each runs SPFA over `O(n)` nodes and edges; every augmentation saturates at least one edge of its path, keeping `A` small for `n <= 1000`.
- **Space:** `O(n)` for the graph and residual arrays.

## Edge cases

- Negative total: impossible, return `-1`.
- All balances non-negative: zero moves.
- `n = 1`: the only person must already be non-negative.
- Zero balances contribute no source or sink edges.
- Costs and flows reach `10^8` units times ring distances, so use 64-bit integers.