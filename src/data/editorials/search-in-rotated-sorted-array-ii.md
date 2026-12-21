A sorted array has been rotated at an unknown pivot and may contain duplicates; you must report whether a target occurs. Unlike the distinct-values version, the usual binary search can get stuck: when the ends and the middle all hold the same value, no comparison tells you which half is sorted.

The naive trap is to fall back to a linear scan - correct, but it throws away the structure. The other trap is to copy the distinct-values binary search unchanged: with `nums = [1, 0, 1, 1, 1]` and `target = 0`, `nums[l] == nums[mid] == nums[r]` makes "is the left half sorted?" unanswerable, and a wrong branch discards the target.

## The key observation

In a rotated sorted array, at least one of the two halves around `mid` is sorted. Comparing `nums[mid]` with `nums[r]` decides which one:

- If `nums[mid] > nums[r]`, the rotation point is to the right of `mid`, so `[l, mid]` is sorted.
- If `nums[mid] < nums[r]`, the rotation point is at or left of `mid`, so `[mid, r]` is sorted.
- If they are equal, nothing can be concluded - but the element at `r` duplicates `nums[mid]`, so it can simply be discarded (`r -= 1`) without losing the target.

## Approach

- `l = 0`, `r = n - 1`.
- While `l < r`: `mid = (l + r) >> 1`.
- If `nums[mid] > nums[r]` and `nums[l] <= target <= nums[mid]`, set `r = mid`; otherwise `l = mid + 1`.
- Else if `nums[mid] < nums[r]` and `nums[mid] < target <= nums[r]`, set `l = mid + 1`; otherwise `r = mid`.
- Else (equal) decrement `r`.
- When `l == r`, return `nums[l] == target`.

```text
l = 0
r = n - 1
while l < r:
    mid = (l + r) / 2
    if nums[mid] > nums[r]:
        if nums[l] <= target <= nums[mid]:
            r = mid
        else:
            l = mid + 1
    else if nums[mid] < nums[r]:
        if nums[mid] < target <= nums[r]:
            l = mid + 1
        else:
            r = mid
    else:
        r -= 1
return nums[l] == target
```

Correctness: the loop keeps the invariant that if the target occurs, it occurs in `[l, r]`. In the first case `[l, mid]` is sorted, so the range test decides exactly whether the target can be there. In the second case `[mid, r]` is sorted, so the target is either in `(mid, r]` or in `[l, mid]`. In the equal case `nums[r] == nums[mid]`: if the target equals that value, `mid` still holds it, and if not, index `r` is irrelevant - so shrinking is safe. When `l == r` the only candidate remains.

## Complexity

- **Time:** `O(log n)` in the usual case, `O(n)` worst case - duplicates such as all-equal values force one `r -= 1` per step.
- **Space:** `O(1)`.

## Edge cases

- Single element.
- All elements equal - the loop degrades to a linear scan but returns the right answer.
- Target absent - the final equality check rejects the last candidate.
- Target at the pivot or at an end.
- Duplicates only at one end - handled by the equal branch.
