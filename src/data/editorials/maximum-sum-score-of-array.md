For each index `i` the sum-score is the larger of two sums: everything from the left end through `i`, or everything from `i` to the right end. Return the best score over all indices. With `n` up to `10^5`, recomputing both sums at every index is `O(n^2)`; the point is that moving from index `i` to `i+1` changes each candidate by exactly one element.

## Approach

Sweep once, keeping `l`, the prefix sum ending at the current index, and `r`, the suffix sum starting there. Start with `l = 0` and `r = sum(nums)`. For each `x`: add `x` to `l` (now the full prefix through this index), update `ans = max(ans, l, r)` (since `r` is still the suffix starting here), then subtract `x` from `r` to prepare the next index. Initialize `ans` to negative infinity: with all values negative, starting at 0 would return 0, which is not the score of any index.

```text
l = 0
r = sum(nums)
ans = -infinity
for x in nums:
    l += x
    ans = max(ans, l, r)
    r -= x
return ans
```

At the top of iteration `i`, `l = sum(nums[0..i-1])` and `r = sum(nums[i..n-1])`. Adding `x = nums[i]` makes `l` the prefix through `i` while `r` is untouched, so `max(l, r)` is exactly the score of index `i`. Every index is visited once and `ans` keeps the maximum, so the final value is the maximum sum-score. The initial values are consistent with the invariant for `i = 0`: an empty prefix and the whole array as suffix.

## Complexity

- **Time:** `O(n)` - one addition and one subtraction per element.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single element: both candidates are that element.
- All negative values: `[-3,-5]` returns `-3`; the `-infinity` initialization is what makes this work instead of returning 0.
- All zeros: every score is 0.
- Mixed signs: prefix and suffix sums can go up and down, but each index is still evaluated exactly.
- Large values: sums reach `10^10`, so fixed-width languages need 64-bit integers.
