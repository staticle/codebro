A day `i` is good when there are at least `time` days on each side, the guards are non-increasing on the way into `i`, and non-decreasing on the way out. Rechecking `time` neighbors for every day is `O(n * time)` and can reach `10^10` operations. With `n <= 10^5`, the two monotonic conditions should be summarized once for every position.

## Approach

Compute `left[i]`, the length of the longest non-increasing run ending at `i`:

- `left[i] = left[i-1] + 1` when `security[i] <= security[i-1]`;
- otherwise `left[i] = 0`.

Compute `right[i]`, the length of the longest non-decreasing run starting at `i`, from right to left:

- `right[i] = right[i+1] + 1` when `security[i] <= security[i+1]`;
- otherwise `right[i] = 0`.

Then day `i` is good exactly when `min(left[i], right[i]) >= time`. If `n <= 2 * time`, no day can have enough room on both sides, so the answer is empty immediately. The reference solution builds both arrays and filters all days; the C++ version restricts the scan to `time .. n-time-1`.

```text
if n <= 2 * time: return []

left = [0] * n
for i from 1 to n-1:
    if security[i] <= security[i-1]:
        left[i] = left[i-1] + 1

right = [0] * n
for i from n-2 down to 0:
    if security[i] <= security[i+1]:
        right[i] = right[i+1] + 1

return [i for i in 0 .. n-1 if min(left[i], right[i]) >= time]
```

The invariant is that `left[i]` is exactly the largest `l` for which `security[i-l] >= ... >= security[i]`; the induction step extends the run only when the next comparison is non-increasing, and resets otherwise. The same argument gives `right[i]` for `security[i] <= ... <= security[i+r]`. Thus `min(left[i], right[i]) >= time` is equivalent to both required monotonic stretches existing, and the run lengths themselves enforce the distance-to-the-border requirement.

## Complexity

- **Time:** `O(n)` - two linear passes and one filter.
- **Space:** `O(n)` for the two run-length arrays.

## Edge cases

- `time == 0`: both arrays are zero and every day qualifies.
- `n <= 2 * time`: early return, since no index has `time` days on both sides.
- All guard counts equal: every comparison is non-strict, so middle days qualify when they have enough room.
- Strictly increasing security: `left` is always zero, so only `time == 0` can work.
- Strictly decreasing security: `right` is always zero.
- Plateaus such as `5, 5, 5`: the `<=` comparisons treat equal values as monotonic.
