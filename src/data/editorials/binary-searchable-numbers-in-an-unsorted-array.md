A randomized binary search picks an arbitrary pivot, keeps only the side that could contain the target, and repeats. Given an array of unique integers, count the values that are guaranteed to be found no matter which pivots are chosen. Simulating every pivot order is exponential; the guarantee has a simple static characterization.

## The key observation

For value x at index i, ask what can eliminate x. A pivot greater than x positioned left of i discards everything to its left, including x. A pivot smaller than x positioned right of i discards everything to its right, including x. Conversely, if every element left of x is smaller and every element right of x is larger, then a pivot < x lies left (only its left side is removed, x survives), a pivot > x lies right (x survives), and a pivot equal to x returns true. So x is guaranteed iff it is a prefix maximum and a suffix minimum: `nums[i] >= max(left)` and `nums[i] <= min(right)`.

## Approach

- Initialize `ok` to all true.
- Left pass with `mx = -infinity`: if `nums[i] < mx`, mark it false; then `mx = max(mx, nums[i])`.
- Right pass with `mi = +infinity` from the end: if `nums[i] > mi`, mark it false; then `mi = min(mi, nums[i])`.
- Return the number of indices still marked.

```text
ok = [true] * n
mx = -infinity
for i from 0 to n-1:
    if nums[i] < mx: ok[i] = false
    mx = max(mx, nums[i])

mi = +infinity
for i from n-1 down to 0:
    if nums[i] > mi: ok[i] = false
    mi = min(mi, nums[i])

return count of true in ok
```

Before testing index i, `mx` is the maximum of the elements strictly to its left, which is the largest pivot that could appear there; the right pass symmetrically keeps the smallest possible pivot to the right. By the characterization, an index survives both passes exactly when no pivot choice can discard it, so the count is the number of guaranteed values. The sentinels must be true infinities (or beyond the value bounds), not 0.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(n)` for the flags; the second pass could count directly and use `O(1)` extra.

## Edge cases

- Sorted input: every value is guaranteed.
- Reverse sorted input such as `[3,2,1]`: none is guaranteed.
- Single element: answer 1.
- Negative values: they are handled by the `-infinity` sentinel.
- Duplicates (the follow-up): the same test stays correct because an equal pivot returns true immediately; only counting distinct values would change.
