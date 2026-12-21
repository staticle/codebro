Mechanics work in parallel: a mechanic of rank `r` repairs `n` cars in `r * n^2` minutes, and all cars must be repaired. With up to $10^5$ mechanics and $10^6$ cars, assigning cars one at a time is hopeless - a dynamic program over mechanics and cars is $O(m \cdot cars) = 10^{11}$ - and a per-car priority queue, while correct, is heavy and easy to get subtly wrong. The key is to flip the question: instead of deciding how many cars each mechanic gets, ask how many cars *can* be repaired within a given time.

## Approach

For a fixed time `t`, a rank-`r` mechanic can finish `n` cars exactly when `r * n^2 <= t`, i.e. `n <= sqrt(t / r)`, so they contribute `floor(sqrt(t / r))` cars. The predicate

`can(t) = sum over r of floor(sqrt(t / r)) >= cars`

is monotone: more time never repairs fewer cars. So binary search for the smallest feasible `t`. A valid upper bound is `ranks[0] * cars * cars`, the time for the first mechanic to repair every car alone.

```text
lo = 0
hi = ranks[0] * cars * cars
while lo < hi:
    mid = (lo + hi) // 2
    total = sum of floor(sqrt(mid / r)) for r in ranks
    if total >= cars: hi = mid
    else: lo = mid + 1
return lo
```

For a fixed `t`, the per-mechanic capacities are independent and any split of at most that many cars is feasible because they work simultaneously - so `can(t)` is exact, not merely a bound. Monotonicity guarantees the binary search converges to the first feasible time, which is the minimum. The upper bound is feasible because the first mechanic alone repairs all cars by then, whether or not it has the smallest rank. The reference expresses the same search as `bisect_left` over `range(hi)` with `can` as the key.

## Complexity

- **Time:** `O(m * log(ranks[0] * cars^2))` - about $10^5 \cdot 47 \approx 5 \cdot 10^6$ square-root evaluations.
- **Space:** `O(1)` extra.

## Edge cases

- One mechanic: the time is `r * cars^2`.
- `cars = 1`: the answer is `min(ranks)`.
- All ranks equal: balanced splitting is optimal, giving `r * ceil(cars / m)^2`.
- `cars = 10^6` with rank 100: the bound reaches $10^{14}$ - use 64-bit integers.
- Perfect squares: `floor(sqrt(t / r))` is exact for square and non-square times alike; prefer an integer square root to avoid floating-point rounding near $10^{14}$.
- A large `ranks[0]` with a smaller rank elsewhere: the bound is loose but still valid.
- `t = 0` is infeasible because `cars >= 1`, so `lo = 0` is a safe floor.
