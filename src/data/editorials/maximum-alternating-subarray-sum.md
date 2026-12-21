You are given an integer array and must maximize $nums[i] - nums[i+1] + nums[i+2] - \cdots \pm nums[j]$ over all non-empty subarrays. With $n \le 10^5$, enumerating subarrays and summing each is $O(n^2)$ (or $O(n^3)$ done literally) - too slow. The trap is reusing plain Kadane's algorithm: the sign of each element depends on its distance from the subarray's start, so the same index can be added in one subarray and subtracted in another.

## Approach

Scan left to right with two values describing the best subarray that ends at the current index:

- `f`: the best alternating sum of a subarray ending here whose last term is added, `+nums[i]`.
- `g`: the best alternating sum of a subarray ending here whose last term is subtracted, `-nums[i]`.

When `x = nums[i]` arrives:

- `f = max(g, 0) + x`: either extend a subarray ending at `i - 1` that ended with a minus (signs alternate, so this one is a plus), or start fresh at `i` when that is negative or nothing precedes it.
- `g = f_old - x`: a minus can only follow a plus at `i - 1`.

```text
ans = f = g = -infinity
for x in nums:
    f, g = max(g, 0) + x, f - x
    ans = max(ans, f, g)
return ans
```

The tuple assignment uses the previous `f` for the new `g`, which is exactly the recurrence.

Invariant: after processing index `i`, `f` equals the maximum alternating sum over all non-empty subarrays ending at `i` whose final sign is plus, `g` the same for a final minus, and `ans` is the maximum over all subarrays ending at or before `i`. Any subarray ending at `i` with a plus either is the singleton `[i]` (value `x`, covered by `max(g, 0) + x` when `g < 0` or absent) or extends one ending at `i - 1` with a minus, whose value is at most `g`; so the recurrence takes the best. The minus case is forced: the previous final sign must be plus, giving `f_old - x`. Since `ans` compares both parities, every subarray is considered, and the final `ans` is the global maximum.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per element.
- **Space:** $O(1)$ - three scalars.

## Edge cases

- Single element: `g` stays $-\infty$ and `f = x`; the answer is `x`.
- All negative values: extending never helps, so `f` picks the largest single element and the answer is that maximum.
- Even-length subarray ending with a minus: only `g` represents it, so `ans` must include `g` - it does.
- All equal values: alternating sums collapse to the value for odd lengths and 0 for even ones; the answer is the value.
- Large magnitudes: sums may exceed 32 bits, so typed languages should use 64-bit integers.
