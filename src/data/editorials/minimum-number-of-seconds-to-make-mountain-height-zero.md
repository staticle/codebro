`mountainHeight` units must be removed by workers acting in parallel. A worker with time `w` spends `w * (1 + 2 + ... + x) = w * x(x+1)/2` seconds to remove `x` units, and the finish time is the slowest worker. The trap is treating the unit assignment as the hard part: which worker removes which unit is a huge search space, but for a fixed time budget every worker is independent, so the real question is only "is `t` seconds enough?" - and that answer is monotone in `t`.

## The key observation

Worker `i` can remove `x` units within `t` seconds iff `w_i * x(x+1)/2 <= t`. Solving the quadratic gives `x <= sqrt(2t/w_i + 1/4) - 1/2`, so the worker's capacity is `floor(sqrt(2t/w_i + 1/4) - 1/2)`. Summing capacities over all workers tells us whether `t` is feasible, and capacities only grow with `t`, so the smallest feasible `t` can be binary searched.

## Approach

Binary search `t` in `[1, 10^16]`. For each midpoint, compute `h = sum over w of floor(sqrt(2t/w + 1/4) - 1/2)` and keep the left half when `h >= mountainHeight`:

```text
check(t):
    h = 0
    for w in workerTimes:
        h += floor(sqrt(2 * t / w + 1/4) - 1/2)
    return h >= mountainHeight

lo = 1, hi = 10^16
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo
```

The Python reference writes this as `bisect_left(range(10**16), True, key=check)`; Java and C++ use the explicit loop and Go uses `sort.Search`. The bound `10^16` covers the worst case of one worker with `w = 10^6` doing `10^5` units: about `5 * 10^15`. The check uses a double square root, so the C reference instead binary searches the largest `x` with `w * x * (x+1) / 2 <= t` per worker and stays in exact integer arithmetic.

The check is exact feasibility: if the capacities sum to at least `H`, hand out `H` units in any way that respects each capacity - every worker can do any amount up to its capacity because cost is increasing in `x` - and every worker finishes by `t`. If the sum is short, no assignment reaches `H`. Monotonicity then guarantees the first feasible `t` is the optimum, which is precisely what the binary search returns.

## Complexity

- **Time:** `O(n log 10^16)` ≈ `O(54 n)` - each check scans the workers once.
- **Space:** `O(1)` beyond the input.

## Edge cases

- One worker: the answer is `w * H(H+1)/2`.
- `mountainHeight = 1`: the answer is `min(workerTimes)`.
- Many slow workers, tiny height: the binary search naturally picks the cheapest single unit.
- Floating point can truncate one unit short at an exact boundary of the square root; that is why the C reference stays with integer arithmetic.
- All capacities can exceed `mountainHeight`; the check simply returns true.
