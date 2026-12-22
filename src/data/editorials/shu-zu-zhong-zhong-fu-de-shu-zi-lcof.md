An array `nums` of length `n` contains values in `0..n-1`, and at least one value is repeated an unknown number of times. Return any repeated value. With `n` up to `10^5`, the naive all-pairs comparison is `10^10` checks. A hash set brings that to `O(n)` time but costs `O(n)` memory, which the value-range constraint makes unnecessary.

## Approach

Sort the array, then walk adjacent pairs and return the first value that equals its predecessor. Sorting brings equal values next to each other, so a duplicate cannot hide.

```text
sort(nums)
for i from 1 to len(nums) - 1:
    if nums[i] == nums[i - 1]:
        return nums[i]
```

The Java reference expresses the same scan with `for (;;)` and `nums[i] == nums[i + 1]`: it is safe to drop the bounds test because the problem guarantees at least one duplicate, so the loop always returns before running off the end.

If a value `v` occurs at least twice, all of its occurrences are contiguous after sorting, hence at least one adjacent pair equals `v`, so the scan finds something. Conversely every adjacent equality it returns is a genuine duplicate. It returns the smallest repeated value, but the judge accepts any repeated one.

The value range `0..n-1` also permits an `O(n)`-time, `O(1)`-space variant: place each value at index `v` (or mark the slot) and detect a collision on the way. The references use sorting because it is shorter and language-agnostic; either meets the limits.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the scan is linear.
- **Space:** `O(1)` extra - the array is sorted in place (the sort's own stack is `O(log n)` in typical implementations).

## Edge cases

- Duplicate at either end: `[2, 2, 1]` and `[1, 2, 2]` both return 2.
- Several repeated values, e.g. `[2, 3, 1, 0, 2, 5, 3]`: returns 2 (any of 2 or 3 is accepted).
- `n = 2`, `[0, 0]`: returns 0.
- The array may also contain values that occur once; nothing assumes it is a permutation.
