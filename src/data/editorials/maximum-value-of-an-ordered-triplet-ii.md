This is the same triplet-value problem as its easy sibling - maximize `(nums[i] - nums[j]) * nums[k]` for `i < j < k`, returning `0` if nothing is positive - but `n` is now `10^5`. Cubic enumeration is `10^15` operations and even the quadratic scan is `10^10`, so the trap is porting the brute force. The linear scan is the only survivor, and the larger bound makes 64-bit arithmetic mandatory in fixed-width languages.

## The key observation

For each position used as `k`, only one number matters from the prefix: the maximum `nums[i] - nums[j]` with `i < j`. That maximum can be carried forward incrementally, because when a new element `x` arrives there are only two new kinds of candidates - `x` as `k` scored against the old difference, or `x` as `j` paired with the best earlier `i`. Keeping the best prefix maximum and the best prefix difference is enough; no pair needs to be stored.

## Approach

- Keep `mx`, the maximum element seen strictly before the current one, `mx_diff`, the best `nums[i] - nums[j]` strictly before it, and `ans`.
- For each `x`, first score `mx_diff * x` - `x` plays `k` and the difference already has `i < j < k`.
- Then offer `mx - x` to `mx_diff` - `x` plays `j`, `mx` plays `i`.
- Then offer `x` to `mx` - `x` becomes an `i` for future positions.
- All start at `0`; since the answer is never negative, a failing candidate simply never beats `0`.

```text
ans = mx = mx_diff = 0
for x in nums:
    ans = max(ans, mx_diff * x)
    mx_diff = max(mx_diff, mx - x)
    mx = max(mx, x)
return ans
```

The invariant after the first `t + 1` elements is: `mx` is the maximum of `nums[0..t]`, `mx_diff` is the maximum of `nums[i] - nums[j]` over `i < j <= t`, and `ans` is the maximum triplet value with `k <= t`. Because the scoring line runs before the two updates, every candidate it forms has three strictly increasing indices. Each update considers all pairs newly enabled by `t`, so the invariant holds inductively, and the `0` initialization matches the required floor for negative triplets.

## Complexity

- **Time:** `O(n)` - a single pass with constant work per element.
- **Space:** `O(1)` - three scalars.

## Edge cases

- `n = 3`: the single triplet decides the answer.
- Strictly increasing arrays: the best difference is negative, so the clamp returns `0`.
- A deep drop followed by a large value, e.g. `[100, 1, 90]`: the difference term pays off.
- Overflow: `(10^6 - 1) * 10^6` is about `10^12`, far beyond 32 bits; the references use `long long`/`long`.
