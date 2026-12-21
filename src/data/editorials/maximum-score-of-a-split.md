Pick a split index $i$ maximizing `prefixSum(i) - suffixMin(i)`, where the suffix minimum runs over `nums[i+1..n-1]`. With $n$ up to $10^5$ and values as negative as $-10^9$, recomputing both quantities for every split is $O(n^2)$ - up to $10^{10}$ operations - and the score itself can be negative, so the accumulator must start below every possible value.

## The key observation

Both ingredients of the score are prefix-computable: the prefix sum grows by one addition per step, and the minimum of `nums[i+1..n-1]` satisfies `suf[i+1] = min(nums[i+1], suf[i+2])`, so one backward pass precomputes every suffix minimum. That turns each candidate split into an $O(1)$ evaluation.

## Approach

Build a suffix-minimum array `suf` where `suf[j]` is the minimum of `nums[j..n-1]`, then sweep forward accumulating the prefix sum and taking the best of `pre - suf[i+1]` over all valid splits `i` from 0 to `n-2`.

```text
n = len(nums)
suf[n-1] = nums[n-1]
for i from n-2 down to 0:
    suf[i] = min(nums[i], suf[i+1])
ans = -infinity
pre = 0
for i from 0 to n-2:
    pre += nums[i]
    ans = max(ans, pre - suf[i+1])
return ans
```

The invariant of the backward pass is that `suf[j]` equals the minimum of `nums[j..n-1]` for every $j$, which holds by induction from the base case `suf[n-1] = nums[n-1]`. In the forward loop, `pre` equals `nums[0] + ... + nums[i]` after the addition, and `suf[i+1]` is exactly the suffix minimum the score definition asks for, so every valid split index is evaluated once with its true score. Since all splits are examined and the maximum is kept, no candidate is lost; initializing the answer to negative infinity is what allows an all-negative array to return a negative optimum rather than 0.

## Complexity

- **Time:** $O(n)$ - one backward pass and one forward pass.
- **Space:** $O(n)$ for the suffix-minimum array.

## Edge cases

- All-negative arrays: the answer is negative; the `-infinity` seed prevents a spurious 0 (example: `[-7, -5, 3]` gives `-2`).
- $n = 2$: the single split yields `nums[0] - nums[1]`.
- Prefix sums reach $10^5 \times 10^9 = 10^{14}$: use 64-bit integers.
- Suffix minimum can be negative, so subtracting it increases the score; the maximum may sit at any index, not necessarily after the largest prefix.
- Duplicate minima in the suffix do not affect the result.