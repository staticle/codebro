A car with `startFuel` must cross `target` miles, and stations on the way can each transfer all their fuel once. The naive greedies both fail: stopping at every station is wasteful, and stopping only when the tank is empty is not minimal either, because a station passed earlier may hold more fuel than the one you are forced to use later. A DP over `(position, stops)` works in `O(n^2)` since `n <= 500`, but the reference solution is simpler: make the refueling decisions retroactively.

## The key observation

At the moment the tank goes negative at position `p`, the car must have stopped at least once at some station before `p`. Which one? The one with the most fuel among all stations already passed but not yet used - a single stop then buys the maximum possible extra range. So keep a max-heap of the fuel of every station passed, and pop only when needed. Each pop is one unavoidable stop, which makes the count minimal.

## Approach

Sweep the stations in order, and append a sentinel `(target, 0)` so the destination is processed like a station. Track `pre`, the last position processed, and subtract `pos - pre` from the current fuel. If fuel is negative, repeatedly add the largest available station fuel from the heap, counting one stop per addition. If the heap empties while fuel is still negative, the destination is unreachable and the answer is `-1`. After arriving, push the current station's fuel (it cannot be used before being reached) and set `pre = pos`.

```text
heap = max-heap
ans = 0
pre = 0
for (pos, fuel_at_pos) in stations + [(target, 0)]:
    fuel -= pos - pre
    while fuel < 0 and heap is not empty:
        fuel += pop_max(heap)
        ans += 1
    if fuel < 0: return -1
    push(heap, fuel_at_pos)
    pre = pos
return ans
```

The heap holds exactly the stations already passed and not yet used, so whenever fuel is short, any feasible route must have stopped at one of them; using the largest dominates using any other for the same single stop, and the choice is always legal because all of them are behind us. Repeating this at every shortage yields the minimum number of stops - a route with fewer stops would have to survive the same shortage with a smaller total of chosen fuels. Reaching a point with exactly zero fuel is fine, since only `fuel < 0` triggers, matching the rule that arriving empty still counts.

## Complexity

- **Time:** `O(n log n)` - each station is pushed once and popped at most once.
- **Space:** `O(n)` for the heap.

## Edge cases

- `target <= startFuel`: reaches without stopping, returns 0.
- No stations and too little fuel: returns `-1`.
- An early station unreachable: returns `-1` immediately.
- Exactly zero fuel at a station or at the target: allowed.
- All stations needed: the heap supplies them one by one.
- Large `target` and fuel values fit the same logic; only distances matter.
- Station positions are strictly increasing per the constraints, so no sorting is needed.
