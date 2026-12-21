A sorted array of unique integers and a target are given; return the target's index, or `-1` when it is absent, in `O(log n)` time. The naive trap is a linear scan, which is `O(n)` and throws away the only structure that matters - the array is sorted. A subtler trap is a binary search that returns the moment it sees `nums[mid] == target`: it is correct, but the reference solution instead searches for the first index whose value is at least the target, which gives a cleaner invariant and a single exit point.

## The key observation

Because `nums` is sorted ascending, the predicate `nums[i] >= target` is monotone: false on a prefix of the array and true on the suffix after it. The first index where it becomes true is the only index that could hold the target. If `nums` contains the target at all, that index is its position; if the value there is not the target, then every element is either smaller (before it) or larger (from it on), so the target is absent.

## Approach

Keep an inclusive search interval `[l, r]`, initially `[0, n - 1]`, and shrink it until one index remains:

- Compute `mid = (l + r) >> 1`.
- If `nums[mid] >= target`, then `mid` is at or after the first true index, so the answer cannot be to its right: set `r = mid`, keeping `mid` itself.
- Otherwise `nums[mid] < target`, so `mid` and everything left of it fail the predicate: set `l = mid + 1`.

When `l == r`, the loop stops on the first index satisfying the predicate, or on the last index when none does. The final equality check distinguishes a found target from an absent one.

```text
l = 0
r = len(nums) - 1
while l < r:
    mid = (l + r) >> 1
    if nums[mid] >= target:
        r = mid
    else:
        l = mid + 1
return l if nums[l] == target else -1
```

Invariant: every index below `l` has `nums[index] < target`, and the first index with `nums[index] >= target`, if one exists in `[0, r]`, lies inside `[l, r]`. The first branch discards `[mid + 1, r]` safely because `mid` already satisfies the predicate. The second discards `[l, mid]` safely because all of those values are too small. Each iteration strictly shrinks the interval, so the loop terminates with `l == r`, where the invariant leaves only that index to check.

## Complexity

- **Time:** `O(log n)` - the interval halves every iteration, so there are at most `ceil(log2 n)` comparisons.
- **Space:** `O(1)` - only two indices and a midpoint.

## Edge cases

- `n = 1`: the loop is skipped and the single element is checked directly.
- Target smaller than every element: the interval collapses to index `0`, the check fails, and `-1` is returned.
- Target larger than every element: `l` stays at `n - 1`, the check fails, and `-1` is returned.
- Target at the last index: the `>=` branch keeps moving `r` left without losing it.
- Negative values: only the sorted order is used, so signs do not matter.
- Duplicate values (not allowed here): the same search returns the leftmost occurrence.
