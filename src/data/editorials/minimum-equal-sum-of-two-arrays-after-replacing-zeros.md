Each zero in two arrays must become a strictly positive integer, and afterwards the two sums must be equal. Return the smallest achievable common sum, or -1 if the sums can never meet. The trap is to think you can lower the larger array: zeros can only increase a sum, so each array has a floor - its current sum plus one per zero - and the only flexibility is upward, and only where a zero exists.

## The key observation

Let $s_1 = \text{sum}(nums_1) + \text{count}_0(nums_1)$ and $s_2$ likewise. These are the minimum sums each array can attain. If $s_1 = s_2$, that value is the answer. If $s_1 < s_2$, array 1 must be raised to $s_2$ - possible exactly when it contains a zero (raise that zero) - and $s_2$ is the answer, since array 2 cannot go below $s_2$. If array 1 has no zero, its sum is fixed at $s_1 < s_2$ and is unreachable, so the answer is -1. The symmetric case is handled by swapping the arrays.

## Approach

The reference computes both floors, swaps the arrays when the first is larger so that $s_1 \le s_2$ always holds, then applies the three cases above.

```text
s1 = sum(nums1) + count of zeros in nums1
s2 = sum(nums2) + count of zeros in nums2
if s1 > s2: return minSum(nums2, nums1)   // swap roles
if s1 == s2: return s1
return -1 if nums1 has no zero else s2
```

Every equalizing assignment gives both sums at least $\max(s_1, s_2)$, so $s_2$ is a lower bound in the unequal case. It is achieved when the smaller array has a zero: set that zero to $s_2 - s_1 + 1$ (positive since $s_1 < s_2$) and every other zero to 1, leaving the larger array at its floor. When the smaller array has no zero there is nothing to raise, and the larger array cannot come down, so no common sum exists.

## Complexity

- **Time:** `O(n + m)` - one pass over each array (the recursive swap runs at most once more).
- **Space:** `O(1)` - a few accumulators.

## Edge cases

- Neither array has a zero and the sums differ: -1.
- Equal floors: the answer is that floor, even if one array could be raised further.
- One array entirely zeros: its floor is its length, and it can absorb any raise.
- Very large sums ($10^5$ elements of $10^6$) require 64-bit arithmetic.
- The zero replacement must be strictly positive, so a zero can never become 0; the floor uses 1 per zero.
