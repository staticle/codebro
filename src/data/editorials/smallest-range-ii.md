Now every element must change: each `nums[i]` becomes either `nums[i] + k` or `nums[i] - k`, and the score is again `max - min` of the result. The naive reading is "like Smallest Range I, but bigger", leading to subtracting `2k` from the original range - which is wrong, because every element must move, so the extremes cannot simply meet in the middle. Trying all `2^n` assignments is hopeless for `n = 10^4`; the useful structure is again in the sorted order.

## The key observation

Sort the array. In an optimal assignment the elements shifted by `+k` form a prefix and those shifted by `-k` form a suffix. To see it, suppose `a <= b` but `a` got `-k` and `b` got `+k`. Swapping their signs replaces `{a-k, b+k}` with `{a+k, b-k}`, and since `a+k` and `b-k` both lie in `[a-k, b+k]`, the overall range cannot grow. Repeating the exchange yields a split where `nums[0..i-1]` is shifted up and `nums[i..]` shifted down.

## Approach

After sorting, try every split `i` from `1` to `n-1`. For a fixed split the smallest value is `min(nums[0] + k, nums[i] - k)` and the largest is `max(nums[i-1] + k, nums[n-1] - k)`, because the prefix is sorted and minimized at its first element while the suffix is sorted and maximized at its last. The no-split cases (all `+k` or all `-k`) give the original range, so the answer starts there and is minimized over all splits.

```text
sort(nums)
ans = nums[n-1] - nums[0]
for i in 1 .. n-1:
    lo = min(nums[0] + k, nums[i] - k)
    hi = max(nums[i-1] + k, nums[n-1] - k)
    ans = min(ans, hi - lo)
return ans
```

The exchange argument shows every assignment is dominated by one of the split assignments, and the formulas evaluate each split's exact range, so the minimum over the enumerated candidates is the global optimum.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the split scan is linear.
- **Space:** `O(1)` beyond the sort's own storage.

## Edge cases

- `n = 1`: the loop is empty and the answer is `0`.
- `k = 0`: every split yields the original range.
- All elements equal: `0`.
- Split in the middle of a run of duplicates: the four candidates can coincide, giving `0`.
- Duplicates in general: sorting keeps equal values adjacent, so a split may cut through a run - the formulas still hold.
