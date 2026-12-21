You are given an even-length array of integers. Repeat `n / 2` times: remove the current smallest and largest element, average them, and collect the average. Return the smallest average collected. With `n <= 50` almost anything passes, so the real traps are simulating the removals on a shrinking list (`O(n^2)` splices) and assuming the pairing is a choice - it is not: the procedure always pairs a specific element with a specific partner.

## The key observation

Sorting makes the process deterministic. After sorting, round `i` removes the `i`-th smallest and the `i`-th largest element of the original array, i.e. `nums[i]` and `nums[n - 1 - i]`. The averages are therefore fixed once the array is sorted; the only task left is to take their minimum.

## Approach

- Sort `nums`.
- For `i` from `0` to `n / 2 - 1`, pair `nums[i]` with `nums[n - 1 - i]`.
- Track the minimum pair sum instead of the minimum average: dividing by `2` is monotone, so `min((a + b) / 2) = min(a + b) / 2`.
- Divide once at the end and return the result as a float.

```text
sort nums
n = len(nums)
best = infinity
for i in 0 .. n/2 - 1:
    best = min(best, nums[i] + nums[n - 1 - i])
return best / 2
```

The invariant is that before round `i` the remaining multiset is exactly the sorted window `nums[i .. n - 1 - i]`. It holds for `i = 0`. Inside the window the smallest element is `nums[i]` and the largest is `nums[n - 1 - i]`, so round `i` removes exactly those two and leaves the window `nums[i + 1 .. n - 2 - i]`, restoring the invariant for the next round. Hence the generated averages are exactly `(nums[i] + nums[n - 1 - i]) / 2`, and the minimum over them is `best / 2`.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the scan.
- **Space:** `O(1)` beyond the input, since the sort is in place.

## Edge cases

- `n = 2`: a single round, the answer is `(min + max) / 2`.
- Duplicate values: sorting groups them; a pair can hold equal values when the window does.
- An odd pair sum, e.g. `1` and `2`: `1.5` - integer division would truncate, so divide as a float (the return type is `float`).
- All elements equal: every average is that value.
- Negative values (outside the constraints): the argument only relies on sorted order, so it still holds.
