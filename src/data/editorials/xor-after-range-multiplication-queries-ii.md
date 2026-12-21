Same problem as the first version - apply `q` range-stride multiplication queries `[l, r, k, v]` with per-operation reduction modulo `10^9 + 7`, then XOR the array - but now `n` and `q` are both up to `10^5`. Simulating every query directly costs `O(q n)` in the worst case (`k = 1`), roughly `10^10` operations, so the brute force is out. The escape hatch is the stride: a query with a large `k` touches few indices, so queries split naturally by `k`.

## The key observation

Pick a threshold `B ~= sqrt(n)`. A query with `k > B` touches at most `n / k < sqrt(n)` indices, so simulating those directly is cheap. A query with `k <= B` touches many indices, but all of its indices lie in a single arithmetic progression `res, res + k, res + 2k, ...` where `res = l % k`; there are only `O(sqrt(n)^2) = O(n)` such progressions, so all small-`k` queries can be folded into a per-progression "multiplier timeline" instead of being replayed against the array.

## Approach

- Build `events[k][res]`: for each small query, record `(t1, v)` where `t1` is the position of `l` within the progression, and, when the range ends before the progression does, `(t2 + 1, v^{-1})` to cancel `v` afterwards using the modular inverse.
- For each progression, sort its events, merge events sharing a timestamp, and sweep the progression once, carrying a running product `cur` that is multiplied into `nums[idx]` at each step.
- Large-`k` queries are simulated index by index as in the naive version.

```text
B = isqrt(n) + 1
for (l, r, k, v) in queries:
    if k > B:
        for idx = l to r step k: nums[idx] = nums[idx] * v % MOD
    else:
        res = l % k
        events[k][res].add(((l - res) / k, v))
        if (r - res) / k + 1 <= (n - 1 - res) / k:
            events[k][res].add(((r - res) / k + 1, inverse(v)))
for k in 1..B, for res in 0..k-1:
    sort and merge events by timestamp
    cur = 1; t = 0
    for idx = res to n-1 step k:
        apply all events with timestamp t into cur
        nums[idx] = nums[idx] * cur % MOD
        t += 1
return XOR of nums
```

The invariant: within one progression, `cur` at step `t` equals the product of all `v` from queries whose interval `[t1, t2]` contains `t` - starts multiply it in, end events divide it out - so the single sweep reproduces exactly the effect of replaying every small query. Because the multiplier is a product mod a prime, cancellation via `inverse(v)` is valid; `MOD` is prime, so every `v` in `[1, 10^5]` is invertible.

## Complexity

- **Time:** `O((n + q) sqrt(n) + q log q)` - large queries cost `O(sqrt(n))` each, the sweep over all progressions is `O(n)` total, and sorting events dominates the rest.
- **Space:** `O(n + q)` for the event buckets and the array.

## Edge cases

- `k = 1`: every query lands in progression `res = 0` with `t` equal to the index.
- `k > B` with `l = r`: a single-element update, cheapest of the large case.
- A range ending exactly at the progression's last index: no cancellation event is recorded.
- `v = 1`: inverse is `1`, events are neutral.
- Duplicate timestamps within one progression must be merged before the sweep, or one multiplier would be applied and cancelled in the wrong order.