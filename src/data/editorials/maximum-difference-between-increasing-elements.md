Return the maximum `nums[j] - nums[i]` over pairs with `i < j` and `nums[i] < nums[j]`, or `-1` when no increasing pair exists. The array has at most 1000 elements, so checking every pair is `O(n^2)` and would pass - but the interesting point is that the pair search collapses to one linear scan. The naive trap is updating a running maximum without tracking the minimum before it, which can pair a later large value with an index that lies after it.

## The key observation

For a fixed `j`, the best partner is the smallest value among `nums[0..j-1]`: any `i` with `nums[i] < nums[j]` gives `nums[j] - nums[i]`, and that difference is largest when `nums[i]` is smallest. So a single running prefix minimum is enough - no pair needs to be remembered.

## Approach

- Initialize `mi = +infinity` and `ans = -1`.
- Scan `x` from left to right.
- If `x > mi`, a valid pair ends here: update `ans = max(ans, x - mi)`.
- Otherwise `x <= mi`; no earlier value is smaller than `x`, so no valid pair can end here, and `x` becomes the new prefix minimum.
- Return `ans`.

```text
mi = +infinity
ans = -1
for x in nums:
    if x > mi:
        ans = max(ans, x - mi)
    else:
        mi = x
return ans
```

Before the iteration for position `j`, the invariant is `mi = min(nums[0..j-1])`. If `nums[j] > mi`, then `nums[j] - mi` is the largest difference ending at `j`, and the global maximum takes it into account. If `nums[j] <= mi`, then `nums[j]` is at most every earlier value, so no increasing pair ends at `j`, and setting `mi = nums[j]` restores the invariant for the next position. This proves both that every candidate considered corresponds to a real pair (the index of `mi` is strictly before `j`) and that no valid pair is missed. Equal values never enter the first branch, which matches the strict inequality in the definition.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` - two variables.

## Edge cases

- Strictly decreasing `nums`, such as `[9,4,3,2]`: no pair is valid and `-1` is returned.
- Equal adjacent values: `x > mi` is strict, so `[5,5]` returns `-1`.
- `[7,1,5,4]`: the minimum becomes 1 and the answer is `5 - 1 = 4`.
- `[1,5,2,10]`: the answer is `10 - 1 = 9`, using a non-adjacent pair.
- `n = 2`: a single comparison.
- Values up to 10^9: the difference is at most 10^9 - 1, which fits in a signed 32-bit integer.
