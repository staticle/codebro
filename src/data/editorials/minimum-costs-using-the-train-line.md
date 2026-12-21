Two routes run over the same stops: regular and express. You start on the regular route at stop 0; moving from regular to express costs `expressCost` every time, moving back is free, and leg `i` costs `regular[i]` or `express[i]` depending on the route you are on. Return the minimum cost to reach each stop. The naive traps are greedy - take the cheaper leg each time - which ignores that the transfer fee is an investment paid back over several express legs, and a one-state DP `best[i]`, which is wrong because the cheapest way to reach stop `i` can end on either route, and the best route for the future depends on which one you are on.

## The key observation

The state is (stop, current route). Two values per stop are enough:

- `f[i]` - minimum cost to reach stop `i` ending on the regular route;
- `g[i]` - minimum cost to reach stop `i` ending on the express route.

To end regular at `i`, come from either route at `i-1` (express to regular is free) and pay `regular[i]`. To end express, either come from regular and pay the transfer, or stay express, then pay `express[i]`.

## Approach

- `f[0] = 0`, `g[0] = infinity` (you start regular; being on express at stop 0 is impossible).
- For `i = 1..n`:
  - `f[i] = min(f[i-1], g[i-1]) + regular[i]`;
  - `g[i] = min(f[i-1] + expressCost, g[i-1]) + express[i]`;
  - `cost[i-1] = min(f[i], g[i])`.
- Return `cost`.

```text
f[0] = 0, g[0] = infinity
for i in 1..n:
    a = regular[i], b = express[i]
    f[i] = min(f[i-1], g[i-1]) + a
    g[i] = min(f[i-1] + expressCost, g[i-1]) + b
    cost[i-1] = min(f[i], g[i])
return cost
```

The invariant is that `f[i]` and `g[i]` are the true minima over all routes to stop `i` ending in the respective state: any route ends in one of the two states, and deleting its last leg leaves a route to `i-1` whose cost is at least the corresponding optimum - so the minimum over the two possible predecessors is exact, by induction from the base case. The transfer fee appears only in the `g` transition from `f`, charged once per switch, exactly as the statement requires.

## Complexity

- **Time:** `O(n)` - one constant-work step per stop.
- **Space:** `O(n)` for the two arrays and the output; `O(1)` if only the previous values are kept.

## Edge cases

- `n = 1`: one leg, `min(regular[1], expressCost + express[1])`.
- `expressCost` huge: the answer is the regular prefix sums.
- Express cheap per leg: pay the transfer once, then ride express - the DP handles it through `g[i-1]`.
- Switching back and forth: each regular-to-express switch pays again (the second example pays 3 twice).
- Costs reach about `2 * 10^10`, so the references use 64-bit integers.
