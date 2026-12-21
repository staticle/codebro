For every index `i` of `nums`, the average difference is the absolute difference between the floored average of the first `i + 1` elements and the floored average of the last `n - i - 1` elements (the average of zero elements is `0`). Return the smallest index with the minimum average difference. With `n` up to 10^5, recomputing both sums for every index costs `O(n^2)` and is the naive trap; the sums overlap heavily, so they should be carried along instead of rebuilt.

## Approach

Sweep once from left to right, keeping a running prefix sum `pre` and suffix sum `suf` (initialized to the total sum).

- At index `i`, add `nums[i]` to `pre` and subtract it from `suf`.
- The left average is `pre // (i + 1)`.
- The right average is `0` when the suffix is empty, otherwise `suf // (n - i - 1)`.
- Compute the absolute difference and update the answer only when it is strictly smaller than the best seen so far.

The strict `<` comparison is what implements the tie-break: later indices with an equal difference never replace the earlier one, so the recorded index is always the smallest among the minima.

```text
pre = 0
suf = sum(nums)
n = len(nums)
best = 0
bestDiff = infinity
for i, x in enumerate(nums):
    pre += x
    suf -= x
    left = pre // (i + 1)
    right = 0 if n - i - 1 == 0 else suf // (n - i - 1)
    d = abs(left - right)
    if d < bestDiff:
        best = i
        bestDiff = d
return best
```

After processing index `i`, `pre` is exactly the sum of `nums[0..i]` and `suf` is exactly the sum of `nums[i+1..n-1]`, because each element moves from one side to the other exactly once. Therefore `left` and `right` are precisely the two floored averages the definition asks for, and `d` is the average difference at `i`. By induction over the loop, `bestDiff` is the minimum of `d` over all processed indices and `best` is the smallest index attaining it: a new minimum is always at a later index, and an equal value never overwrites. Hence the returned index is the smallest global minimizer.

## Complexity

- **Time:** `O(n)` - one pass, constant work per index.
- **Space:** `O(1)` extra space beyond the input.

## Edge cases

- `nums = [0]`: the suffix is empty, `right = 0`, and index `0` is returned.
- The last index always has `right = 0`, since the average of zero elements is defined as `0`.
- Ties keep the earliest index, e.g. `[1, 2, 3]` where two indices reach the same difference.
- All equal elements: every difference is `0` and index `0` is returned.
- Large values: prefix sums can reach `10^5 * 10^5 = 10^10`, so fixed-width implementations need 64-bit integers; Python integers are unbounded.
- Both sums are non-negative, so floor division behaves the same in every reference language.
