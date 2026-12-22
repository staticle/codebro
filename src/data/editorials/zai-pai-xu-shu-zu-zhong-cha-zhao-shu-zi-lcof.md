Given a sorted array of up to 50,000 integers and a target, count how many times the target appears. Because the array is sorted, all copies of the target sit next to each other, so the answer is the distance between two boundaries. The naive trap is scanning the whole array (or scanning outward from the first hit): it is correct but `O(n)`, and it throws away the ordering that makes the boundaries findable in logarithmic time.

## Approach

The reference defines one helper, `search(x)`, that returns the first index whose value is `>= x` (the lower bound). Two calls suffice: `search(target)` is the left edge of the target block, and `search(target + 1)` is the left edge of the first value greater than the target - exactly one past the block's right edge. Their difference is the number of occurrences.

The helper is the classic half-open binary search: `l = 0`, `r = n`, and while `l < r`, compare `nums[mid]` with `x`. If `nums[mid] >= x` the answer cannot be right of `mid`, so `r = mid`; otherwise every index up to `mid` is too small, so `l = mid + 1`. The loop ends with `l == r` at the boundary.

- `search(target)` - first index with value at least `target`.
- `search(target + 1)` - first index with value greater than `target`.
- The difference counts exactly the values equal to `target`.

```text
search(x):
    l = 0, r = nums.length
    while l < r:
        mid = (l + r) >> 1
        if nums[mid] >= x: r = mid
        else: l = mid + 1
    return l

return search(target + 1) - search(target)
```

The loop maintains that every index below `l` holds a value `< x` and every index at or above `r` holds a value `>= x`. Initially both claims are vacuous (`l = 0`, `r = n`); each step shrinks `[l, r)` while preserving them. When `l == r`, no index is left in between, so `l` is the first position with value `>= x`. The sorted array's values equal to `target` form a contiguous block starting at `search(target)` and ending just before `search(target + 1)`, so the difference is its length.

## Complexity

- **Time:** `O(log n)` - two binary searches.
- **Space:** `O(1)` - only the two pointers.

## Edge cases

- Empty array: both searches return 0, difference 0.
- Target absent: both searches land on the same index, difference 0.
- Every element equals the target: `n` occurrences.
- Target below all elements or above all elements: 0.
- `target = 2^31 - 1`: `target + 1` overflows a 32-bit int; use `upper_bound` (or compare with `> target`) instead.
