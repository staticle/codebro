`n` computers must run simultaneously, each holding at most one battery at a time, and batteries can be swapped at integer moments. Maximize the common running time. Battery capacities reach `10^9` and there can be `10^5` of them, so the answer can exceed `10^14`: simulating minute by minute is hopeless, and simple averages are wrong because a single huge battery cannot be used by two computers at once.

## The key observation

Fix a candidate time `T`. Every computer needs `T` minutes, so `n * T` battery-minutes must be supplied. One battery of capacity `b` can contribute at most `min(b, T)`: at most `b` because it holds that much, at most `T` because only `T` minutes elapse and it can serve one computer at a time. Hence `sum(min(b, T)) >= n * T` is necessary - and it is also sufficient: if some battery has `b >= T`, dedicate it to one computer and recurse on the other `n - 1` with the remaining total, which is still at least `(n - 1) * T`; otherwise drain batteries one after another to fill one computer for `T` minutes, splitting a battery at an integer boundary if needed, and recurse. The predicate is monotone - if `T` is achievable, so is every smaller time - which is exactly the shape a binary search needs.

## Approach

Binary search `T` in `[0, sum(batteries)]`. The reference keeps `l = 0` and `r = sum`, and always tests the upper middle, `(l + r + 1) // 2`, so that `l = mid` cannot loop forever when `r = l + 1`. For each `mid` it checks `sum(min(x, mid) for x in batteries) >= n * mid` and moves `l` up on success, `r` down otherwise. The final `l` is the largest feasible time. The sum is accumulated in 64 bits in Java (`long`).

```text
l = 0
r = sum(batteries)
while l < r:
    mid = (l + r + 1) // 2
    if sum(min(x, mid) for x in batteries) >= n * mid:
        l = mid
    else:
        r = mid - 1
return l
```

The invariant is that `l` is feasible (0 trivially is) and `r` is an upper bound on every feasible time - initially the total sum, since no time larger than the total energy can be served, and afterwards the discarded half. The predicate argument above proves each decision exact, so when `l == r` it is the maximum feasible time.

## Complexity

- **Time:** `O(m log(sum))` - about 47 predicate evaluations for `m = 10^5` batteries and `sum <= 10^14`, each costing `O(m)`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: the answer is `sum(batteries)`.
- `n` equal to the number of batteries: the answer is the smallest battery.
- Sums above `2^31` (up to `10^14`): 64-bit arithmetic is required.
- A single dominant battery: it is capped at `T`, so its extra capacity cannot rescue the other computers.
- Abundant equal batteries: the search converges to `sum // n`.
- `T = 0` is always feasible, so `l` is never undefined.
