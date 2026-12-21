An element is a peak if it is strictly greater than its neighbors, with the boundary imagined as $-\infty$. Adjacent elements are guaranteed unequal, and multiple peaks may exist - return any of them - in `O(log n)`. The trap is the linear scan: it finds a peak but ignores the structure that makes binary search possible.

## The key observation

Compare `nums[mid]` with `nums[mid + 1]`:

- If `nums[mid] < nums[mid + 1]`, the array is rising at `mid`. It must fall somewhere at or before the right boundary (which is $-\infty$), so a peak exists in `[mid + 1, r]`.
- If `nums[mid] > nums[mid + 1]`, the array is falling at `mid`. Going left, the boundary is $-\infty$, so a peak exists in `[l, mid]`.

Only the direction of the slope matters, never the actual values.

## Approach

Binary search with the invariant that a peak exists inside `[l, r]`:

```text
l = 0
r = n - 1
while l < r:
    mid = (l + r) >> 1
    if nums[mid] > nums[mid + 1]:
        r = mid
    else:
        l = mid + 1
return l
```

When the loop ends, `l == r` and the invariant says that single index is a peak.

Why the halves are safe: if `nums[mid] < nums[mid + 1]`, take the maximum of `[mid + 1, r]` at index `p`. Its left neighbor is smaller: if `p == mid + 1` that is the given inequality, otherwise `nums[p - 1] <= nums[p]` and adjacent elements differ. Its right neighbor is smaller if `p < r` by maximality, or is the $-\infty$ boundary if `p == r`. So `p` is a peak in the right half. The other case is symmetric, taking the maximum of `[l, mid]`, whose right neighbor is smaller than `nums[mid]` when `p == mid` by the given inequality.

The initial interval contains a peak because the maximum of the whole array is one: both its neighbors, if they exist, are smaller.

## Complexity

- **Time:** `O(log n)` - the interval halves each step.
- **Space:** `O(1)`.

## Edge cases

- One element: the loop is skipped, returns index 0, a peak against both boundaries.
- Strictly increasing: always moves right, returns the last index, a peak against the right boundary.
- Strictly decreasing: always moves left, returns index 0.
- Two elements: one comparison decides.
- Multiple peaks: any is acceptable, and the search lands on whichever half the slope points to.
