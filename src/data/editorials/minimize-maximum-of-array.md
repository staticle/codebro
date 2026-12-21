An operation picks `i >= 1` with `nums[i] > 0`, decrements it and increments `nums[i-1]`: value only moves left, never right, and the leftmost element can never be reduced. We want the smallest achievable maximum for `n` up to $10^5$ and values up to $10^9$. The naive trap is to assume the answer is the rounded-up average: for `[10,1]` the average is 5.5, but the answer is 10 because the 10 at index 0 has nowhere to go. Simulating operations is hopeless, so the reference binary searches the answer with an exact feasibility check.

## Approach

For a candidate maximum `mx`, scan from right to left carrying `d`, the amount of value that must be pushed further left than the current position:

1. At position `i` (from `n-1` down to `1`), the load is `nums[i] + d`. At most `mx` can stay, so the excess `max(0, nums[i] + d - mx)` must move to `i-1`.
2. Position `0` cannot move anything, so the candidate is feasible iff `nums[0] + d <= mx`.

```text
check(mx):
    d = 0
    for i = n - 1 down to 1:
        d = max(0, d + nums[i] - mx)
    return nums[0] + d <= mx

lo, hi = 0, max(nums)
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo
```

Feasibility is monotone in `mx` - a larger cap can only help - so binary search converges to the minimum feasible cap. The check is exact: after processing the suffix `i+1..n-1`, `d` is the least total amount that must cross the boundary between `i` and `i-1`. Each suffix position can retain at most `mx`, and everything else must keep moving left because moves only go left, so no strategy can cross less. The greedy crosses exactly that much, and pushing is always legal while there is excess. At the end all leftover load sits at position 0 together with `nums[0]`; it fits iff it is at most `mx`. Hence `check(mx)` is true exactly when `mx` is achievable, and the search returns the smallest one.

## Complexity

- **Time:** $O(n \log(\max nums))$ - each check is a linear scan, and the search does at most 30 iterations for values up to $10^9$.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `[10,1]`: index 0 cannot improve, so every `mx < 10` is rejected; the answer is 10.
- Already non-increasing, e.g. `[5,4,3]`: the answer is 5 - the leftmost element dominates.
- All zeros: `lo = hi = 0`, returns 0.
- Strictly increasing, e.g. `[0,100]`: 50 - excess is pushed left until both halves balance.
- Zeros inside the array: the check still carries excess across them to the left.
- Duplicates and ties: nothing special, the recurrence only reads values.
