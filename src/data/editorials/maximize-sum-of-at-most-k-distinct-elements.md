From a positive-integer array choose at most `k` elements with maximum sum, no duplicates allowed, returned in strictly descending order. `n <= 100`, so any $O(n^2)$ passes fine, but the naive traps are conceptual: picking the `k` largest elements *with* duplicates (the second `93` in `[84,93,100,77,93]` is worthless - the sum wants distinct values), or sorting and then filtering without care for where each value's last occurrence sits.

## Approach

Sort ascending, then walk from the right end. In a sorted array the occurrences of one value are contiguous, so the *last* occurrence of each distinct value is the element whose next neighbor to the right is different (or is the final element). Taking exactly those elements and stopping after `k` picks yields the `k` largest distinct values, already in descending order because the walk goes right to left. If fewer than `k` distinct values exist, the walk simply ends - "at most `k`" allows returning all of them.

```text
sort nums ascending
ans = []
for i from n-1 down to 0:
    if i + 1 < n and nums[i] == nums[i + 1]:
        continue          # not the last occurrence of its value
    ans.append(nums[i])
    k -= 1
    if k == 0:
        break
return ans
```

The invariant: after sorting, `nums[i]` is the last occurrence of its value iff `i == n-1` or `nums[i] != nums[i+1]`; the loop tests exactly this, so each distinct value contributes at most one element, and contributions happen in strictly decreasing value order. Choosing the `k` largest distinct values maximizes the sum because all elements are positive - every additional distinct value available strictly increases the sum, so taking the top `k` of them (all of them, if fewer than `k` exist) is optimal. Any selection containing a non-top-`k` distinct value can be improved by swapping in a skipped larger one.

## Complexity

- **Time:** $O(n \log n)$ for the sort; the walk is linear.
- **Space:** $O(n)$ for the result (sorting in place aside).

## Edge cases

- `k` greater than the number of distinct values: all distinct values are returned (`[1,1,1,2,2,2]`, `k = 6` gives `[2,1]`).
- `k = 1`: only the maximum value.
- All elements equal: one distinct value, returned once regardless of `k`.
- Duplicates straddling the stop point: the `k == 0` break ends the walk before any further value is considered.
- Values up to $10^9$ with `n <= 100`: sums fit any 64-bit integer.