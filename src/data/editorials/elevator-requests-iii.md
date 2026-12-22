At time 0 the elevator is at floor `start`, and each second it can move one floor up, one floor down, or wait. A request `[arrival, floor]` can only be fulfilled on its floor at or after `arrival`, and we must minimize the time when the last request is fulfilled. With `n` up to `10^9` floors, any search over floor/time states is hopeless, and greedy orders (nearest first, or by arrival time) are not optimal either. The real constraint is `requests.length <= 16`: the set of fulfilled requests, not the building, is the state.

## The key observation

Arriving earlier at a floor is never worse than arriving later, because the elevator can simply wait. So for a fixed order of visits the best schedule is deterministic: go straight to the next requested floor, and if its arrival time has not come yet, wait for it. The only choice is the order, and with at most 16 requests we can enumerate orders implicitly with a bitmask DP.

## Approach

Let `f[mask][j]` be the minimum time at which exactly the requests in `mask` are fulfilled and the elevator is at the floor of request `j`, with `j` fulfilled last.

- For a single request `mask = {j}`: `f = max(|start - floor_j|, arrival_j)` - travel, then wait if needed.
- Otherwise, try every `j0` in `mask` with `j0 != j` as the previous last request: `f[mask][j] = min over j0 of max(f[mask without j][j0] + |floor_j0 - floor_j|, arrival_j)`.
- The answer is `min over j of f[full][j]`.

```text
m = len(requests)
f = [[0] * m for _ in range(1 << m)]
for mask in 0 .. (1 << m) - 1:
    for j in 0 .. m - 1:
        if mask has bit j:
            f[mask][j] = infinity
            prev = mask ^ (1 << j)
            if prev == 0:
                f[mask][j] = max(abs(start - requests[j].floor), requests[j].arrival)
            else:
                for j0 in 0 .. m - 1:
                    if j0 != j and prev has bit j0:
                        d = abs(requests[j0].floor - requests[j].floor)
                        f[mask][j] = min(f[mask][j], max(f[prev][j0] + d, requests[j].arrival))
return min(f[full][j] for j in 0 .. m - 1)
```

`f[mask][j]` is exactly the earliest time for a schedule that fulfills `mask` and ends at `floor_j` with `j` last: the last leg starts from some `j0` at the optimal time `f[mask without j][j0]`, takes `|floor_j0 - floor_j|` seconds, and can only fulfill `j` at `max(..., arrival_j)`. Minimizing over `j0` is optimal by induction, and keeping only the earliest time per state is safe because an earlier state dominates a later one (the elevator can wait). Every schedule fulfills the requests in some order, and its finishing time is at least the DP value of that order, so the minimum over permutations is a lower bound; conversely each DP path is a real schedule (it may fulfill extra requests on the way, which only helps), so the bound is attained.

## Complexity

- **Time:** `O(2^m * m^2)` - every mask/`j` pair tries up to `m` predecessors; at `m = 16` this is about 16 million steps.
- **Space:** `O(2^m * m)` for the table (64K masks times 16).

## Edge cases

- `m = 1`: the answer is the base case directly.
- Several requests on the same floor: distance `0`, so they are fulfilled in arrival order without travel.
- An arrival later than the travel time makes the elevator wait; `max` handles it.
- `start` already on a requested floor: distance `0` for that request.
- Large arrival times (`10^9`): use 64-bit integers where `int` is 32-bit; totals can exceed `2^31`.
