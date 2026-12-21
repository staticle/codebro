`arr` is a mountain array: values strictly increase to a single peak and then strictly decrease. Return the peak's index in `O(log n)` time. The naive trap is a linear scan for the maximum - correct but `O(n)`, and explicitly ruled out - or a binary search that compares `arr[mid]` with both neighbors and then guesses a side, which can stall when `arr[mid]` is a local maximum of the searched range but not the global peak. The reliable comparison is with exactly one neighbor: the slope.

## The key observation

On a mountain, the slope to the right of `mid` decides where the peak can be. If `arr[mid] < arr[mid + 1]` we are on the ascending side, so the peak is strictly to the right of `mid`. If `arr[mid] > arr[mid + 1]` we are on the descending side, so the peak is at `mid` or to its left. Since `arr[0] < arr[1]` and `arr[n-2] > arr[n-1]`, the peak always lies in `[1, n-2]`, so the search starts there.

## Approach

- Set `left = 1` and `right = n - 2` - the peak cannot be an endpoint.
- While `left < right`, take `mid = (left + right) >> 1`.
- If `arr[mid] > arr[mid + 1]`, the slope is descending: set `right = mid`.
- Otherwise the slope is ascending: set `left = mid + 1`.
- Return `left`; the loop ends with `left == right`, the peak.

```text
left, right = 1, n - 2
while left < right:
    mid = (left + right) >> 1
    if arr[mid] > arr[mid + 1]:
        right = mid
    else:
        left = mid + 1
return left
```

The invariant is that the peak index always lies in the closed interval `[left, right]`. It holds initially. If `arr[mid] > arr[mid + 1]`, no index greater than `mid` can be the peak: the array is already decreasing at `mid`, and a mountain cannot rise again after decreasing. So `right = mid` keeps the peak. If `arr[mid] < arr[mid + 1]`, the array is still increasing at `mid`, so the peak is at least `mid + 1` and `left = mid + 1` keeps it. The interval shrinks every iteration, so when it collapses to one index that index must be the peak. The comparison is always in bounds because `mid < right <= n - 2`, so `mid + 1` exists.

## Complexity

- **Time:** `O(log n)` - the interval at least halves every iteration.
- **Space:** `O(1)` - two indices and a midpoint.

## Edge cases

- `n = 3`: the range is the single index 1, the loop never runs, returns 1.
- Peak at index 1 or `n - 2`: handled by `right = mid` and `left = mid + 1` respectively.
- Large values (`10^6`): only comparisons, no arithmetic on values.
- A peak near an end never escapes `[1, n-2]`, by the mountain guarantee.
- The comparison is strict, matching the guarantee that adjacent values differ.
