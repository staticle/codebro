Split a positive integer array into two non-empty parts and minimize `|max(part1) - min(part2)|`. The array can have 100000 elements, so enumerating partitions is impossible. Two common traps: assuming the parts must be contiguous subarrays (they need not be), and sorting but then comparing non-adjacent elements. The value only ever depends on two elements, one from each part, which points at sorting.

## Approach

Sort the array and return the smallest difference between consecutive elements.

```text
findValueOfPartition(nums):
    sort(nums)
    ans = infinity
    for i in 1..len(nums)-1:
        ans = min(ans, nums[i] - nums[i-1])
    return ans
```

Let `d` be that smallest adjacent gap. For any partition, the value is `|u - v|` where `u = max(part1)` and `v = min(part2)`, and `u`, `v` are distinct elements. The closest pair of elements in a set is always adjacent in sorted order, so `|u - v|` is at least `d`; hence no partition beats `d`. Conversely, if the gap `d` occurs between sorted positions `i` and `i+1`, put the first `i+1` elements in one part and the rest in the other: both parts are non-empty, the maximum of the lower part is `nums[i]`, the minimum of the upper part is `nums[i+1]`, and the value is exactly `d`. Therefore the minimum is `d`.

## Complexity

- **Time:** $O(n \log n)$ - dominated by the sort; the scan is linear.
- **Space:** $O(1)$ beyond the sort's own storage ($O(\log n)$ for a typical in-place sort).

## Edge cases

- `n = 2`: the only gap is the answer.
- Duplicate values: the gap is 0, and splitting equal values achieves it.
- Already sorted or reversed: sorting normalizes both.
- Values up to $10^9$: differences fit comfortably, but the input type should still be respected.
- All values distinct: the answer is the closest pair, not necessarily the first gap.
- A large array: the sort dominates, and the linear scan afterwards is negligible.
- The minimum pair at the array boundary: the split is still between two non-empty parts because `n >= 2`.
