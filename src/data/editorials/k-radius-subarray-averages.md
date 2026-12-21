Given `nums` and an integer `k`, build `avgs` where `avgs[i]` is the average of `nums[i-k] .. nums[i+k]` (inclusive, integer division), or `-1` when there are fewer than `k` elements before or after `i`. Only indices `k <= i <= n-1-k` get a value; every valid window has exactly `2k + 1` elements.

The naive version sums each window from scratch: $O(nk)$, which is $10^{10}$ operations at the limits `n = k = 10^5`. The trap is doing that; the fix is noticing that consecutive windows share all but two elements.

## The key observation

The window centered at `i` is the window centered at `i - 1` shifted one step: add `nums[i + k]`, drop `nums[i - k - 1]`. Maintaining a running sum turns every average into $O(1)$ work.

## Approach

The reference keeps `s`, the sum of a window that has grown to at most `2k + 1` elements, and scans `i` from left to right:

1. Add `nums[i]` to `s`.
2. Once `i >= 2k`, the window `[i - 2k, i]` is complete. Its center is `i - k`, so set `ans[i - k] = s // (2k + 1)`.
3. Then remove the oldest element, `nums[i - 2k]`, so the next iteration maintains the same window size.

`ans` starts as all `-1`; indices that never become a center - the first `k` and the last `k` - keep that value automatically.

```text
ans = [-1] * n
s = 0
for i in 0 .. n-1:
    s += nums[i]
    if i >= 2k:
        ans[i - k] = s // (2k + 1)
        s -= nums[i - 2k]
return ans
```

The invariant: at the start of iteration `i`, `s` is the sum of `nums[max(0, i - 2k - 1) .. i - 1]` capped to the last `2k + 1` elements. After adding `nums[i]`, when `i >= 2k` the sum covers exactly `[i - 2k, i]`, the full window centered at `i - k`; the assignment is therefore the required integer average; the subtraction restores the invariant for the next iteration. Indices below `k` or above `n - 1 - k` are never assigned, which is exactly the "not enough elements on one side" condition.

## Complexity

- **Time:** $O(n)$ - one add, at most one division and one subtraction per element.
- **Space:** $O(1)$ extra besides the output array.

## Edge cases

- `k = 0`: the window is a single element, every `i >= 0` qualifies, and `avgs` equals `nums`.
- `2k + 1 > n`: the condition `i >= 2k` never holds, so everything stays `-1`.
- `n = 2k + 1`: only the center index `k` receives a value.
- Large values: the window sum can reach $10^5 \cdot 10^5 = 10^{10}$, so fixed-width languages must use 64-bit sums (the Java reference uses `long`).
- Integer division truncates toward zero; since `nums[i] >= 0` it coincides with floor, but the distinction would matter for negative inputs, which the constraints exclude.
