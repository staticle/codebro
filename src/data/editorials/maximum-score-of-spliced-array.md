Two arrays of equal length; you may swap one subarray between them (or do nothing), and the score is the maximum of the two array sums. With `n` up to 10^5, trying every subarray and recomputing sums is `O(n^3)`, and even `O(n^2)` is too slow. The step that unlocks it is rewriting the effect of a swap: for an interval `[l, r]`, the sum of `nums1` changes by `sum(nums2[l..r]) - sum(nums1[l..r])`, which is the sum of the difference array over that interval. So for each direction, the best swap is a maximum-subarray problem.

## Approach

- Compute the totals `s1` and `s2`.
- Define `f(a, b)` as the maximum subarray sum of the elementwise difference `a - b`, computed with Kadane's recurrence: extend the current run while it is positive, otherwise restart at the current element.
- If we want `nums1` to be the larger array, swapping `[l, r]` yields `s1 + sum(nums2 - nums1)` over the interval, whose best value is `s1 + f(nums2, nums1)`.
- Symmetrically, the best resulting `nums2` is `s2 + f(nums1, nums2)`.
- Return the maximum of the two. Swapping the whole array is always a candidate, so the case of doing nothing is covered.

```text
f(a, b):
    t = mx = a[0] - b[0]
    for i in 1..n-1:
        v = a[i] - b[i]
        t = t > 0 ? t + v : v
        mx = max(mx, t)
    return mx

s1 = sum(nums1); s2 = sum(nums2)
return max(s2 + f(nums1, nums2), s1 + f(nums2, nums1))
```

Kadane's invariant is that `t` is the maximum sum of a subarray ending at the current index, since either the previous best suffix is worth keeping (positive) or the current element alone is better. Hence `mx` is the maximum over all intervals. For any swap, the score is `max(s1 + d, s2 - d)` where `d` is the difference sum over the swapped interval. Taking the maximum over intervals and over the two branches of the outer `max` gives `max(s1 + max d, s2 + max(-d))`, which is exactly what the code returns. The "no swap" option is included because the whole-array interval gives one of the two original totals.

## Complexity

- **Time:** `O(n)` - two Kadane passes plus two sums.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: swapping the only element just exchanges the arrays, so the answer is `max(nums1[0], nums2[0])`.
- Equal arrays: all differences are zero, and the answer is the common sum.
- One array elementwise larger: the best swap interval may be a single element, or none at all.
- Negative differences are handled because Kadane restarts whenever the running suffix is not positive.
- Large sums require a 64-bit accumulator in fixed-width languages.
