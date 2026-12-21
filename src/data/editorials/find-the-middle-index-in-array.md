Return the leftmost index where the sum of the elements strictly left of it equals the sum strictly right of it, treating an empty side as 0. Values may be negative, which matters: the sums are not monotone, so two pointers closing in from both ends, or binary search on a prefix sum, do not apply. The direct trap is recomputing both sides for every index, which is `O(n^2)`; even at `n <= 100` that is needlessly quadratic, and a prefix-array version pays `O(n)` extra memory for something one running sum can do.

## Approach

Sweep once, maintaining both sides as running sums.

- Initialize `l = 0` and `r = sum(nums)` - before index 0 the whole array is on the right.
- For each index `i`: first remove `nums[i]` from `r`, so `r` is now the sum after `i`; if `l == r`, return `i`; otherwise add `nums[i]` to `l` and continue.
- If the loop ends, return `-1`.

```text
l = 0
r = sum(nums)
for i in 0 .. n-1:
    r -= nums[i]
    if l == r:
        return i
    l += nums[i]
return -1
```

At the start of iteration `i` the invariant is `l = nums[0] + ... + nums[i-1]` and `r = nums[i] + ... + nums[n-1]`. Subtracting `nums[i]` from `r` leaves exactly the right-hand sum of index `i`, so the comparison tests index `i`'s definition directly. Indices are examined in increasing order and the first success returns immediately, so the index returned is the leftmost one. Every index is tested exactly once, so no valid index can be missed.

## Complexity

- **Time:** `O(n)` - one addition and one subtraction per index.
- **Space:** `O(1)` - two running sums.

## Edge cases

- Single element: both sides are empty, so index 0 matches.
- Match at index 0 or at `n - 1`: the empty side is 0 and is handled naturally.
- Negative values: the running sums can rise and fall, which the linear scan handles fine.
- All zeros: returns 0.
- No match: returns `-1`.
- Duplicate values: the leftmost match wins because of the early return.
