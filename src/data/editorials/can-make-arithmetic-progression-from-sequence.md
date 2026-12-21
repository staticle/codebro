Given an array, decide whether its elements can be reordered into an arithmetic progression - a sequence where consecutive differences are equal. Reordering is free, so the given order carries no information; the trap is checking the array as-is, or only checking that the maximum, minimum and length fit some progression. Sorting exposes the only order that can possibly work.

## Approach

- Sort the array.
- If any permutation is an arithmetic progression, the sorted array is one too (the same progression, possibly reversed), so the common difference is forced: `d = arr[1] - arr[0]`.
- Walk the sorted array and require every consecutive difference to equal `d`.
- Return `true` if all do, `false` at the first mismatch.

```text
sort arr
d = arr[1] - arr[0]
for i in 2 .. n-1:
    if arr[i] - arr[i-1] != d: return false
return true
```

Any arithmetic progression, once sorted, is again an arithmetic progression with the same common difference in absolute value, so if some permutation is one, the sorted array is one. Conversely, if the sorted array has a constant difference, it is itself a valid progression. Checking adjacent differences against `d` is therefore exact: a single mismatch proves the sorted order is not a progression, and since that is the only candidate order, no permutation is. Duplicates are handled naturally - a run of equal values forces `d = 0`, and any later distinct value then fails.

## Complexity

- **Time:** `O(n log n)` - sorting dominates; the scan is linear.
- **Space:** `O(1)` auxiliary beyond the sort, which is done in place.

## Edge cases

- `n = 2`: always true, the loop body never runs.
- All elements equal: `d = 0`, true.
- Duplicates that break the progression, e.g. `[1, 1, 3]`: `d = 0` but `3 - 1 != 0`, false.
- Negative values: differences work unchanged.
- A large element at the end, e.g. `[1, 2, 3, 100]`: caught by the last comparison.
