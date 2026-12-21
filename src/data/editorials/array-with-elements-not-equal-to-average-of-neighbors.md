Rearrange an array of distinct integers so that no element equals the average of its two neighbors: for every interior i, `(a[i-1] + a[i+1]) / 2 != a[i]`. Any valid answer is accepted. Sorting is the obvious first try and it is wrong - in `[1,2,3]` the middle element is exactly the average - while repeated random shuffling is the other trap: unbounded and unnecessary.

## The key observation

If an element is strictly greater than both neighbors, or strictly less than both, it cannot equal their average. So it suffices to build a wiggle arrangement: sort, then alternate elements taken from the lower half and the upper half. In the result every odd position holds an upper-half element (greater than both neighbors) and every even position holds a lower-half element (less than both neighbors).

## Approach

- Sort `nums`.
- Let `m = ceil(n / 2)` be the size of the lower half.
- Emit `nums[0], nums[m], nums[1], nums[m+1], ...` - for i from 0 to m-1 append `nums[i]`, then `nums[i+m]` when it exists.
- Return the new array.

```text
sort(nums)
m = (n + 1) / 2
ans = []
for i = 0 to m-1:
    ans.push(nums[i])
    if i + m < n:
        ans.push(nums[i + m])
return ans
```

All values are distinct. The element at odd result index `2k+1` is `nums[m+k]`, and its neighbors are `nums[k]` and `nums[k+1]`, both smaller because `m+k > k+1` for `m >= 2`. The element at even index `2k` (k ≥ 1) is `nums[k]`, with neighbors `nums[m+k-1]` and `nums[m+k]`, both larger. Hence every interior element is a strict local extremum, and an average of two numbers always lies strictly between them, so it can never equal the extremum.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting.
- **Space:** `O(n)` for the returned arrangement (the sort itself may use more in some languages).

## Edge cases

- `n = 3`: the result is `[a, c, b]` with c the maximum, always valid.
- Odd n: the lower half has one extra element; the final element has no right neighbor and is not interior.
- n up to 10^5: sorting is comfortably fast.
- Duplicates would break the strictness argument, but the constraints guarantee distinct values.
