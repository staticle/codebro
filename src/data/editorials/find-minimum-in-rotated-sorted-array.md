A sorted array of unique values was rotated between `1` and `n` times, so it consists of two ascending runs (or one, when the rotation is a multiple of `n`), and you must return the minimum in `O(log n)`. The minimum is the first element of the second run; the trap is that a linear scan is `O(n)` and that comparing `nums[mid]` only with its immediate neighbor gives no direction to move.

## The key observation

The last element `nums[-1]` is the maximum of the whole array: it is the last value of the original sorted order after rotation. Because values are unique, the predicate `nums[i] <= nums[-1]` is monotone. Every element before the minimum belongs to the first run and is strictly greater than `nums[-1]`, while every element from the minimum onward belongs to the second run and is at most `nums[-1]`. So the minimum is exactly the first index where the predicate becomes true, and you can binary search for it.

## Approach

Keep `l = 0`, `r = n - 1`, and compare the middle with the fixed `nums[-1]`:

- If `nums[mid] > nums[-1]`, `mid` is still in the first run, so the minimum is strictly to the right: `l = mid + 1`.
- Otherwise `mid` is at or past the minimum: `r = mid`.

```text
l = 0
r = n - 1
while l < r:
    mid = (l + r) >> 1
    if nums[mid] > nums[-1]:
        l = mid + 1
    else:
        r = mid
return nums[l]
```

Invariant: the minimum index lies in `[l, r]`. The first case discards `[l, mid]`, which contains only first-run values larger than `nums[-1]`, so it cannot contain the minimum. The second keeps `mid`, because `mid` may itself be the minimum. Each iteration shrinks the interval, so `l == r` lands on the minimum.

This is the same structure as the usual variant comparing `nums[mid]` with `nums[r]`; using the fixed last element is valid because uniqueness makes the predicate strict on the left side.

## Complexity

- **Time:** `O(log n)` - the interval halves each iteration.
- **Space:** `O(1)` - no auxiliary structure.

## Edge cases

- `n = 1`: the loop is skipped, returns the only element.
- No rotation (rotated `n` times): every element satisfies the predicate, returns index `0`.
- Rotated `n - 1` times: the minimum is the last element, returns index `n - 1`.
- Two elements: one comparison decides.
- Negative values: only the relative order matters.
