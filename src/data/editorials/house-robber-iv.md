Rob at least `k` houses, never two adjacent, and minimize the maximum amount taken from any single house. With `n` up to `10^5` and values up to `10^9`, enumerating which houses to rob explodes; the direct DP would have to track capability and count together.

## The key observation

For a fixed capability `mx`, only houses with `nums[i] <= mx` may be robbed, and the question becomes: can we pick at least `k` non-adjacent such houses? This is monotone in `mx` - if `mx` works, any larger capability works - so the answer is the smallest feasible `mx` and can be binary searched. Feasibility itself is a greedy: scan left to right and rob the earliest eligible house whenever it is not adjacent to the previous robbery.

## Approach

- `feasible(mx)`: `cnt = 0`, `last = -2`; for each `i`, if `nums[i] <= mx` and `i - last > 1`, increment `cnt` and set `last = i`; return `cnt >= k`.
- Binary search `mx` in `[1, max(nums)]`: if `feasible(mid)`, move the right end down; otherwise move the left end up.
- Return the converged value.

```text
feasible(mx):
    cnt = 0
    last = -2
    for i in 0..n-1:
        if nums[i] <= mx and i - last > 1:
            cnt += 1
            last = i
    return cnt >= k

lo = 1
hi = max(nums)
while lo < hi:
    mid = (lo + hi) // 2
    if feasible(mid):
        hi = mid
    else:
        lo = mid + 1
return lo
```

Greedy optimality: consider any valid selection of eligible houses and its first chosen index `p`. The earliest eligible index `q <= p` can replace `p` without becoming adjacent to the second chosen house, which is at least `p + 2 > q + 1`. Repeating this exchange turns an optimal selection into the greedy one, so the greedy count is the maximum possible. The binary search maintains that `hi` is feasible - the answer is at most `max(nums)`, and the problem guarantees `k` houses can be robbed - and that `lo` is a lower bound. When they meet, the value is the minimum capability, and monotonicity guarantees no feasible value was skipped.

## Complexity

- **Time:** `O(n log(max(nums)))` - about 30 feasibility scans for values up to `10^9`.
- **Space:** `O(1)` extra.

## Edge cases

- `k = 1`: the answer is `min(nums)`.
- `k` at its maximum of `ceil(n/2)`: houses must alternate, and the greedy finds such a selection.
- All values equal: the answer is that value.
- `n = 1`: answer `nums[0]`.
- Adjacent eligibility: `i - last > 1` forbids neighbors, and `last = -2` allows house `0`.
- Values much larger than `k`: the search range is over values, never counts.
