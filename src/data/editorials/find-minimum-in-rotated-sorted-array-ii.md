This is the rotated sorted array problem again, but `nums` may contain duplicates. Return the minimum while doing as few operations as possible. The naive scan is `O(n)`; the goal is to keep the binary search from the unique version working as often as possible. The trap is that duplicates destroy the strict comparisons it relies on: with ties, `nums[mid]` can equal an endpoint even when `mid` and the endpoint sit in different runs.

## Approach

Compare `nums[mid]` with the current right bound `nums[r]`, not with a fixed last element:

- `nums[mid] > nums[r]`: the rotation point is strictly to the right, so `l = mid + 1`.
- `nums[mid] < nums[r]`: the segment `[mid, r]` is ascending, so `mid` is at or after the minimum and the minimum cannot be right of it: `r = mid`.
- `nums[mid] == nums[r]`: no directional information. Discard `r` by setting `r -= 1`.

```text
l = 0
r = n - 1
while l < r:
    mid = (l + r) >> 1
    if nums[mid] > nums[r]:
        l = mid + 1
    elif nums[mid] == nums[r]:
        r -= 1
    else:
        r = mid
return nums[l]
```

The equality case is the only new one, and it is safe: `nums[mid] == nums[r]` with `mid < r` means the value at `r` also occurs at `mid`, which stays in `[l, r - 1]`. Dropping `r` cannot drop the last copy of the minimum, whether `r` was the minimum or not.

Invariant: a minimum value occurs in `[l, r]`. Let `p` be the first minimum index. In the first case, if `p <= mid` then `p <= mid <= r` all lie in the ascending run starting at `p`, forcing `nums[mid] <= nums[r]`, a contradiction, so `p > mid`. In the second case, if `p > mid` then `mid` is in the left run while `r >= p` is in the right run, and every left-run value is at least every right-run value, forcing `nums[mid] >= nums[r]`, a contradiction, so `p <= mid`. The equality case keeps a copy of the minimum as argued. Each step preserves the invariant and shrinks the range, so the final `l` holds a minimum.

## Complexity

- **Time:** `O(log n)` in the typical case, but `O(n)` in the worst case - when `nums[mid] == nums[r]` the range shrinks by one, and an array of all equal values forces `n - 1` such steps. This is why duplicates matter: binary search can no longer always decide.
- **Space:** `O(1)`.

## Edge cases

- All elements equal: shrinks one by one and returns that value.
- `n = 1`: returns the only element.
- Two equal elements: equality drops one, returns the same value.
- Duplicates of the minimum on both sides of the pivot: the equality rule still preserves a copy.
- Already sorted: `r` walks down to index `0`.
