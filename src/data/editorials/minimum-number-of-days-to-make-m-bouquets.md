`bloomDay[i]` is the day flower `i` opens, and we need `m` bouquets of `k` adjacent open flowers. The answer is the earliest day this is possible, or `-1`. The constraint that matters is `bloomDay[i]` up to 10^9: simulating day by day is hopeless, and the number of subsets of flowers is astronomical. The naive trap is a greedy simulation that opens flowers day by day; the real structure is that feasibility is monotone - if `m` bouquets can be made by day `d`, they can certainly be made by any later day - which points at binary search on the answer.

## Approach

- Binary search the day in `[1, max(bloomDay) + 1]`. The upper bound is one past the last possible bloom, used as an "impossible" sentinel.
- `check(days)`: scan `bloomDay`, keeping `run`, the number of consecutive flowers open by `days`. Reset `run` to `0` on a closed flower. Whenever `run` reaches `k`, form a bouquet, increment the count and reset `run`.
- If `check(mid)` is true, search the lower half; otherwise the upper half.
- Return the found day, or `-1` if it exceeds `max(bloomDay)`.

```text
check(days):
    bouquets = 0, run = 0
    for x in bloomDay:
        run = run + 1 if x <= days else 0
        if run == k:
            bouquets += 1
            run = 0
    return bouquets >= m

mx = max(bloomDay)
l, r = 1, mx + 1
while l < r:
    mid = (l + r) / 2
    if check(mid): r = mid
    else: l = mid + 1
return -1 if l > mx else l
```

The check is greedy but exact: taking the first `k` consecutive open flowers for a bouquet can only leave more room for later bouquets than skipping them, because any solution's first bouquet ends no earlier than the greedy one. Monotonicity makes binary search valid: the predicate is false and then true, so `l` converges to the first true day. If even at `mx` the check fails - exactly when `floor(n / k) < m`, equivalently `m * k > n` - the search ends at `mx + 1`, which is reported as `-1`.

## Complexity

- **Time:** `O(n log max(bloomDay))` - each of the `O(log 10^9)` checks scans the array once.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `m * k > n`: impossible, `-1`.
- `k = 1`: the answer is the `m`-th smallest bloom day.
- `m = 1`: the minimum over all windows of `k` consecutive flowers of the window's maximum bloom day.
- All bloom days equal: either that day or `-1`.
- Feasible only at the very last bloom: the answer is `max(bloomDay)`, and the sentinel keeps the search in range.
