Packages must ship in the given order within `days` days, and we want the smallest capacity that makes it possible. The order constraint is the part people miss: packages cannot be rearranged to balance days. With up to `5 * 10^4` packages, testing capacities one by one is far too slow, and an average-weight guess is not guaranteed to be optimal either.

## Approach

The feasibility predicate is monotone: if capacity `mx` works, every larger capacity works too, because the same packing remains valid. That makes binary search the right tool.

1. Lower bound: `max(weights)` - a ship must carry the heaviest package.
2. Upper bound: `sum(weights)` - one day, everything.
3. `check(mx)` simulates shipping in order: start a day with `ws = 0`, `cnt = 1`; for each weight add it, and if `ws > mx`, start a new day with that package (`cnt += 1`, `ws = w`). Feasible iff `cnt <= days`.
4. Binary search for the smallest feasible capacity: while `lo < hi`, test `mid`; feasible moves `hi` to `mid`, infeasible moves `lo` to `mid + 1`.

```text
check(mx):
    ws = 0; cnt = 1
    for w in weights:
        ws += w
        if ws > mx:
            cnt += 1
            ws = w
    return cnt <= days

shipWithinDays(weights, days):
    lo = max(weights)
    hi = sum(weights)
    while lo < hi:
        mid = (lo + hi) / 2
        if check(mid): hi = mid
        else: lo = mid + 1
    return lo
```

Correctness: the greedy simulation computes the minimum number of days for a fixed capacity. Filling a day with as many packages as fit is optimal because the order is fixed - shipping a package earlier, whenever it fits, can never require more days later (standard exchange argument). Hence `check` is exact, monotonicity guarantees the binary search converges to the least feasible capacity, and the lower bound is tight because capacities below the heaviest package are infeasible.

## Complexity

- **Time:** `O(n log(sum W))` - each check is linear, and the search range is at most `5 * 10^4 * 500`.
- **Space:** `O(1)` - only counters.

## Edge cases

- `days = 1`: answer is the total weight.
- `days = n`: answer is the heaviest package.
- A single package.
- All packages equal: capacity is that weight.
- One very heavy package forces the lower bound above any average.
