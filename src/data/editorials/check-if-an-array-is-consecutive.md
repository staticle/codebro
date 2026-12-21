`nums` is consecutive if, with `x` its minimum and `n` its length, it contains every value in `[x, x + n - 1]` - no gaps, no duplicates, nothing outside. The naive check sorts and verifies adjacent differences of one (`O(n log n)`), or tests membership for each value in the range (up to `O(n * range)`). With values bounded by `10^5` and `n` up to `10^5`, neither is necessary: the range has exactly `n` values, so counting distinct entries settles it.

## Approach

Take `mi = min(nums)` and `mx = max(nums)`. The array is consecutive exactly when three quantities agree: the number of distinct values, the size of the span `mx - mi + 1`, and the length `n`. The reference is a single chained comparison, `len(set(nums)) == mx - mi + 1 == len(nums)`.

```text
mi = min(nums)
mx = max(nums)
return len(set(nums)) == mx - mi + 1 and mx - mi + 1 == len(nums)
```

If `nums` is consecutive, its values are exactly `mi..mx`, so it has `n` distinct values and `mx - mi + 1 = n`. Conversely, suppose `len(set(nums)) = mx - mi + 1 = n`. Then all `n` values are distinct, and each lies in the interval `[mi, mx]`, which contains exactly `n` integers - so the values are exactly that interval, which is the definition of consecutive. Chaining the equalities checks both directions at once, and both are needed: `[1,2,3,1]` has 3 distinct values and span 3 but length 4, and is not consecutive.

## Complexity

- **Time:** `O(n)` expected - one pass each for `min`, `max` and the hash set.
- **Space:** `O(n)` for the set. A sort-based variant uses `O(n log n)` time and `O(1)` extra space, but the reference uses the set.

## Edge cases

- `n = 1`: always true - a single element spans itself.
- Duplicates: `[1,1,2]` has span 2, 2 distinct values and length 3, so it is rejected.
- `[1,3]`: span 3, 2 distinct values, length 2 - rejected.
- Zero as a value: `[0,1,2]` is consecutive; `[0,2]` is not.
- Values up to `10^5`: `mx - mi + 1` is at most `10^5 + 1`, no overflow concern.
