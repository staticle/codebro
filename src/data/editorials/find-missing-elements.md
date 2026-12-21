The array `nums` holds unique integers that originally covered a full contiguous range, with some values missing. The promise that matters is that the smallest and largest values of the original range are still present, so the range endpoints are recoverable from the array itself. With `n <= 100` the trap is over-engineering: there is no need for a sieve over `1..100` or an in-place permutation trick.

## Approach

The reference solution reconstructs the range from `min(nums)` and `max(nums)`, then tests every integer strictly between them against a set built from the array. Because the endpoints are guaranteed present, the missing values are exactly the integers in the open interval that never appear. Collecting them in ascending order yields the sorted result directly.

```text
mn = min(nums); mx = max(nums)
present = set(nums)
missing = []
for x = mn + 1 .. mx - 1:
    if x not in present:
        missing.append(x)
return missing
```

The invariant is that every integer in `[mn, mx]` was in the original array by the problem statement, so an integer in that closed interval is missing exactly when it is absent from `nums`. The endpoints `mn` and `mx` are present, which is why the scan runs over `mn + 1 .. mx - 1` and never emits them. The loop visits candidates in increasing order and each is appended at most once, so the output is sorted and complete without a final sort.

## Complexity

- **Time:** $O(n + mx - mn)$, bounded by about $200$ operations given the constraints.
- **Space:** $O(n)$ for the set.

## Edge cases

- No gaps: `[7, 8, 6, 9]` - the interval is fully covered and the result is empty.
- Unsorted input with reversed endpoints: `[5, 1]` - `min` and `max` still fix the range as `[1, 5]`, giving `[2, 3, 4]`.
- `n == 2` with a large gap: the result has every integer between the two values.
- Input order is irrelevant; values are unique, so set membership is unambiguous.
- Values live in `1..100`, but the solution never assumes the range starts at 1.