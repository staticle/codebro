Given a non-empty integer array `nums` with `-100 <= nums[i] <= 100` and up to $10^5$ elements, return the largest sum of any contiguous subarray. The statement demands $O(n)$, which rules out the $O(n^2)$ enumeration of all subarrays (and the $O(n \log n)$ divide-and-conquer). The classic trap is initializing the answer to `0`: when every element is negative the best subarray is the single least-negative element, and `0` would wrongly win because the empty subarray is not allowed.

## The key observation

For each position, the only subarrays worth considering are those ending there. If `f` is the best sum ending at the previous position, the best ending at the current one is either `f + x` (extend) or `x` (start fresh) - i.e. `max(f, 0) + x`. A negative prefix can never help, so it is discarded. The global answer is the maximum `f` ever seen.

## Approach

The reference is Kadane's algorithm with `ans = -inf` and `f = 0`. For each `x`, set `f = max(f, 0) + x` and `ans = max(ans, f)`. Starting `ans` at negative infinity rather than zero is what makes all-negative arrays correct; `f = 0` is just an empty prefix, which is allowed as a starting point because a subarray must contain at least the current element.

```text
ans = -infinity
f = 0
for x in nums:
    f = max(f, 0) + x
    ans = max(ans, f)
return ans
```

Correctness: after processing the element at index `i`, `f` equals the maximum sum over all subarrays ending exactly at `i`. By induction: a subarray ending at `i` is either `[i]` alone or a subarray ending at `i - 1` extended by `nums[i]`; the best of the first kind is `nums[i]`, of the second `f_prev + nums[i]`, and `max(f_prev, 0) + nums[i]` is exactly the maximum of the two. Since `ans` takes the maximum over every `f`, and every subarray ends somewhere, `ans` is the maximum over all subarrays.

## Complexity

- **Time:** $O(n)$ - one pass, $O(1)$ work per element.
- **Space:** $O(1)$ - two running values.

## Edge cases

- `[-1]`: `f = -1`, `ans = -1`.
- All negative, e.g. `[-2, -3, -1]`: returns `-1`, the best single element; starting `ans` at `0` would be wrong.
- All positive: returns the total sum.
- Mixed, e.g. `[-2,1,-3,4,-1,2,1,-5,4]`: returns `6` for `[4,-1,2,1]`.
- Zeros: never harmful, `f` is unaffected by extending through them.
