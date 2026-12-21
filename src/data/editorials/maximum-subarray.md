Find the maximum sum over all non-empty contiguous subarrays. The constraint that matters is $n \le 10^5$: enumerating all subarrays is $O(n^2)$, or $O(n^3)$ if sums are recomputed, which is too slow, so a single pass is needed. The naive trap is initializing the answer to zero - with an all-negative array the correct answer is the least negative element, not the empty sum.

## Approach

Kadane's algorithm keeps one running value:

- `f` is the best sum of a subarray ending exactly at the current index.
- `ans` is the best sum seen anywhere so far.

For each element `x`, either extend the previous best ending subarray (if it is positive, it helps) or start fresh at `x`: `f = max(f, 0) + x`. Then `ans = max(ans, f)`. Both start at `nums[0]` so the first element is handled without a special empty subarray.

```text
ans = f = nums[0]
for x in nums[1:]:
    f = max(f, 0) + x
    ans = max(ans, f)
return ans
```

The invariant is that after processing an element, `f` equals the maximum sum over subarrays ending at that index. Any such subarray is either the single element `x` (sum `x`) or an ending subarray of the prefix extended by `x`; the best extension uses the best previous ending sum when it is positive and drops it when it is not - exactly `max(f, 0) + x`. Since every subarray ends at some index, `ans`, the maximum of all `f` values, is the maximum over all subarrays. Non-emptiness is preserved because `f` always includes the current element.

The problem's follow-up asks for divide and conquer: split the array, take the best from each half, and find the best subarray crossing the midpoint from suffix maxima on the left and prefix maxima on the right - $O(n \log n)$ total. The reference is the linear version.

## Complexity

- **Time:** $O(n)$ - one pass with constant work.
- **Space:** $O(1)$ - two scalars.

## Edge cases

- A single element: the loop is empty and the element is returned.
- All negative: `f` restarts at each element and `ans` ends at the largest one.
- Zeros mixed with negatives: a zero is a better restart than a negative prefix.
- The maximum subarray at the very beginning or end: `ans` is updated at every index.
