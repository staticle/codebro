Every subarray of length at least three must have a positive sum, and one operation may replace any element with any 64-bit integer. The trap is trying to repair each non-positive subarray individually: a single huge value placed at the right index repairs every subarray that crosses it, so the real task is to place as few such values as possible.

## The key observation

Scan left to right, keeping a segment since the last repaired index. Inside a segment, a subarray `(u, r]` ending at `r` has length `r - u`, which is at least three exactly when `u <= r - 3`. If the prefix sum at `r` is no larger than some earlier prefix sum at such a `u`, the subarray `(u, r]` has non-positive sum and must be repaired. Repairing the right endpoint `r` (set it huge) fixes every subarray containing `r`, and any future subarray an earlier repair could fix also contains `r`; so the greedy choice is optimal.

## Approach

- `l` is the index just before the current segment, `s` is the prefix sum since `l`, and `pre_mx` is the largest prefix sum seen at an index far enough back to form a length-3 subarray with `r`.
- For each `r`: add `nums[r]` to `s`.
- If the segment has at least three elements and `s <= pre_mx`, count a repair and restart with `l = r`, `s = 0`, `pre_mx = 0`.
- Otherwise, if `r - l >= 2`, record `pre_mx = max(pre_mx, s - nums[r] - nums[r-1])`, the prefix sum ending at `r - 2`.

```text
l = -1; ans = 0; s = 0; pre_mx = 0
for r, x in nums:
    s += x
    if r - l > 2 and s <= pre_mx:
        ans += 1
        l = r; s = 0; pre_mx = 0
    else if r - l >= 2:
        pre_mx = max(pre_mx, s - x - nums[r-1])
return ans
```

The invariant is that every length-3+ subarray entirely inside a processed segment is positive, and every subarray crossing a repaired index is positive too: a repaired value is set to `10^18`, while a subarray holds at most `10^5` other values of magnitude `10^9`, so its sum is at least `10^18 - 10^14 > 0`. When `s <= pre_mx`, some `u <= r-3` has `P[u] = pre_mx >= s = P[r]`, so `(u, r]` is non-positive and needs an operation on one of its indices. Choosing `r` is safe by exchange: replacing any repair index `p <= r` with `r` still fixes every future subarray that contains `p`, because such a subarray ends after `r` and therefore must also contain `r`. If no violation fires, every `u <= r-3` has `P[u] < P[r]` by the definition of `pre_mx`, so all new subarrays ending at `r` are positive.

## Complexity

- **Time:** `O(n)` - each index is inspected once.
- **Space:** `O(1)`.

## Edge cases

- `n = 3`: exactly one window is checked.
- Already positive: zero repairs.
- All negative: a repair fires at the end of the first window, then the segment restarts.
- Zero sums count as violations - the requirement is strictly positive, hence the `<=` test.
- Use 64-bit arithmetic: intermediate sums reach `10^14` in magnitude.
