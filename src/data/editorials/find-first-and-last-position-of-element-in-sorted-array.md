The array is sorted non-decreasing and may contain duplicates; we need the first and last index of `target`, `[-1, -1]` if absent, in `O(log n)`. A linear scan is `O(n)` and disallowed; worse, it is easy to write a binary search that lands on *some* occurrence and then expand sideways, which degrades to linear time on an array of equal values. The clean way is to observe that the range is completely determined by two boundaries.

## The key observation

For a sorted array, define `lower_bound(x)` as the first index whose value is `>= x`. Then:

- `lower_bound(target)` is the first position that could hold `target`.
- `lower_bound(target + 1)` is the first position whose value is `> target` (values are integers), i.e. one past the last `target`.

So the answer is `[l, r - 1]` when `l < r`, and `[-1, -1]` when `l == r` (no occurrence).

## Approach

Compute both bounds with the standard half-open binary search: keep `[lo, hi)` with the invariant that the answer lies in it, probe the middle, and move `hi` down when the probe is `>= x` (the probe could be the answer) or `lo` up otherwise.

```text
lower_bound(x):
    lo = 0
    hi = n
    while lo < hi:
        mid = (lo + hi) / 2
        if nums[mid] >= x: hi = mid
        else: lo = mid + 1
    return lo

l = lower_bound(target)
r = lower_bound(target + 1)
if l == r: return [-1, -1]
return [l, r - 1]
```

The invariant of the loop is that every index before `lo` holds a value `< x` and every index from `hi` on holds a value `>= x`. It is maintained by the two branches, holds initially (`[0, n)`), and at `lo == hi` pins the unique boundary: `lo` is the first index with `nums[lo] >= x`. Applying this to `target` and `target + 1` gives exactly the first and last occurrence of `target`, since the array is sorted and integer-valued. If no element equals `target`, both bounds point at the same insertion position and the check returns `[-1, -1]`.

## Complexity

- **Time:** two binary searches, `O(log n)` each.
- **Space:** `O(1)`.

## Edge cases

- Empty array: both bounds are `0`, so `[-1, -1]`.
- `target` smaller than every element: `l = r = 0` -> `[-1, -1]`.
- `target` larger than every element: `l = r = n` -> `[-1, -1]`.
- One occurrence: `[l, l]`.
- All elements equal to `target`: `[0, n-1]`.
- `target + 1` cannot overflow here because `|target| <= 10^9`, but in a general 32-bit setting the second bound would be better written as "first index with value > target".
