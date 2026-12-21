Choose exactly `k` subarrays (repetition allowed, overlap allowed) maximizing the sum of `max - min` over the chosen subarrays. With `n` up to $5 \times 10^4$ and `k` up to $10^5$, enumerating subarrays - there are $\Theta(n^2)$ - is hopeless, and a monotonic-stack scan over all subarray values is machinery the problem does not need.

## The key observation

Repetition is allowed, so the optimal strategy is to pick the single best subarray `k` times. The whole problem collapses to: what is the maximum of `max - min` over all subarrays?

## Approach

For any subarray `nums[l..r]`, its max is at most the global maximum and its min is at least the global minimum, so its value is at most `max(nums) - min(nums)`. The whole array `[0, n-1]` is a subarray that attains exactly that bound. So the best subarray value is `max(nums) - min(nums)`, and the answer is `k` times it.

```text
mx = max(nums)
mn = min(nums)
return k * (mx - mn)
```

Correctness is a two-sided bound. Upper bound: every subarray's value is `<= max(nums) - min(nums)` because enlarging a range can only raise its max and lower its min, so no subarray can beat the global spread. Achievability: the subarray spanning the entire array contains both the global max and the global min, so its value equals the spread. Choosing it `k` times is legal precisely because repeats are permitted, and the sum of `k` copies of the maximum attainable per-pick value is maximal - any selection using a strictly smaller value somewhere could swap in the best subarray and strictly improve.

## Complexity

- **Time:** $O(n)$ - one pass for the max and one for the min.
- **Space:** $O(1)$.
- The answer reaches $k \cdot (max - min) \approx 10^5 \times 10^9 = 10^{14}$, so use 64-bit arithmetic in fixed-width languages.

## Edge cases

- All elements equal: spread 0, answer 0 for any `k`.
- `k = 1`: just the best subarray value, the global spread.
- `n = 1`: max equals min, answer 0.
- Max and min adjacent or at the ends: irrelevant - the whole array always realizes the spread.
- Large `k` with large values: the product needs 64-bit; Java-style references return `long`.