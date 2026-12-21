Count the elements of `nums` that have both a strictly smaller and a strictly greater element somewhere in the array. With `n <= 100`, a pairwise check is `O(n^2)` and would pass, but it is unnecessary: the property depends only on the two extreme values.

## The key observation

An element `x` has a strictly smaller element in the array exactly when `x > min(nums)`, and a strictly greater one exactly when `x < max(nums)`. Both hold precisely when `min(nums) < x < max(nums)`. The value `x` does not need a partner of a different value - just any element - so duplicates of an interior value are each counted.

## Approach

Compute the minimum and maximum in one pass, then count the elements strictly between them - the reference does this in two lines: `mi, mx = min(nums), max(nums)` followed by `sum(mi < x < mx for x in nums)`. Java streams the min and max and loops once for the count.

```text
mi = min(nums)
mx = max(nums)
ans = 0
for x in nums:
    if mi < x and x < mx:
        ans += 1
return ans
```

The invariant is that after the first pass `mi` and `mx` are the global extremes, and the second pass counts exactly the elements satisfying the equivalence above. The extremes themselves never count - even when they appear several times - because the inequalities are strict. Every `x` strictly between the extremes has `mi` as a smaller witness and `mx` as a greater witness, and no other element can qualify.

## Complexity

- **Time:** `O(n)` - two passes.
- **Space:** `O(1)`.

## Edge cases

- All elements equal: `mi == mx`, answer `0`.
- Only two distinct values: nothing lies strictly between them, answer `0`.
- Single element: answer `0`.
- Negative values: the comparison works unchanged.
- Duplicated interior values: each occurrence is counted separately.
