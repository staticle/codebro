The cost of a subarray is `(max - min) * length`, and the task counts subarrays with cost at most `k`. With `n` up to $10^5$ there are about $5 \times 10^9$ subarrays, so enumerating them is out of the question. The monotonicity to exploit: widening a window can only grow both factors, so for a fixed right end the cost is non-decreasing as the window extends left, and once a left boundary is ruled out it stays ruled out as the right end grows.

## Approach

Two pointers with two monotonic deques of indices: `q1`'s front is the window maximum and `q2`'s front is the window minimum. Before appending index `r`, pop from the back of each deque every entry the new element dominates (smaller-or-equal for the max deque, larger-or-equal for the min deque), keeping both monotonic so their fronts give the extrema in $O(1)$. Advance `l` while the cost of `[l..r]` exceeds `k`, popping deque fronts lazily once `l` moves past them. The guard `l < r` keeps the window non-empty, so singleton windows - cost 0 - are always valid, which matters when `k = 0`. Each `r` contributes `r - l + 1`, the number of subarrays ending at `r` whose left end is at or right of `l`.

```text
q1, q2 = empty deques of indices
l = 0; ans = 0
for r, x in nums:
    while q1 nonempty and nums[q1.back] <= x: q1.pop_back
    while q2 nonempty and nums[q2.back] >= x: q2.pop_back
    q1.push_back(r); q2.push_back(r)
    while l < r and (nums[q1.front] - nums[q2.front]) * (r - l + 1) > k:
        l += 1
        if q1.front < l: q1.pop_front
        if q2.front < l: q2.pop_front
    ans += r - l + 1
return ans
```

Correctness rests on the containment argument: for `r' > r`, the window `[l..r']` contains `[l..r]`, so `max - min` and the length are both at least their values at `r`, making the cost non-decreasing in `r` for fixed `l`. A left boundary rejected at some `r` can never become valid later, so the two-pointer never needs to rewind and is exact. At each `r` the valid left ends are exactly `[l..r]`, counted by `r - l + 1`.

## Complexity

- **Time:** $O(n)$ - each index enters and leaves each deque once, and `l` only moves forward.
- **Space:** $O(n)$ for the deques.

## Edge cases

- `k = 0`: only windows with `max == min` count; the `l < r` guard still keeps single-element windows valid.
- All elements equal: every window has cost 0, so all $n(n+1)/2$ subarrays count.
- The product reaches $(10^9)(10^5) = 10^{14}$ with `k` up to $10^{15}$, so the cost expression needs 64-bit arithmetic.
- The deques store indices, not values, because `l` must advance past the recorded extrema.
