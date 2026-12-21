For a 0-indexed array `nums`, return the largest `(nums[i] - nums[j]) * nums[k]` over `i < j < k`, or `0` when every triplet is negative. With `n <= 100` a triple loop would pass, but the same scan solves the `10^5` variant, and the interesting part is collapsing the three choices into running maxima.

## The key observation

Fix `k`. The best triplet ending at `k` uses the largest `nums[i] - nums[j]` over `i < j < k`. That difference is itself a running quantity: it is maximized by pairing the largest value seen so far (as `i`) with the smallest later value (as `j`). So one left-to-right pass can maintain the best prefix value and the best difference, and score each `x` as a possible `k` before folding `x` into those maxima.

## Approach

- `mx` is the largest element strictly before the current index, `mx_diff` the largest `nums[i] - nums[j]` with `i < j` strictly before it, and `ans` the best triplet value.
- For each `x`: first try `mx_diff * x` - at that moment both maxima involve only earlier indices.
- Then offer `mx - x` to `mx_diff`, treating `x` as a new `j`.
- Finally offer `x` to `mx`, treating it as a possible `i` for later positions.
- All start at `0`, which also implements the "return `0` if all triplets are negative" rule.

```text
ans = mx = mx_diff = 0
for x in nums:
    ans = max(ans, mx_diff * x)
    mx_diff = max(mx_diff, mx - x)
    mx = max(mx, x)
return ans
```

After processing the first `t + 1` elements, `mx` equals the maximum of `nums[0..t]`, `mx_diff` equals the maximum of `nums[i] - nums[j]` over `0 <= i < j <= t`, and `ans` is the best triplet value whose largest index is at most `t`. The updates happen in that order: `mx_diff * x` is evaluated before `x` joins either maximum, so it corresponds to a genuine `i < j < k = t`. Each update takes the max of the old value and every new pair created by adding `t`, so the invariant extends. Clamping at `0` is correct because the problem asks for `0` when no positive triplet exists.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - three running variables.

## Edge cases

- Exactly three elements: only one triplet is considered.
- Strictly increasing input such as `[1, 2, 3]`: the difference is negative, so `ans` stays `0`.
- Equal elements: every difference is `0`, the answer is `0`.
- Large values: with `nums[i] <= 10^6` the product reaches `10^12`, so the C++/Java references use 64-bit accumulators.
