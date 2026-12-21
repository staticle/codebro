We are given `nums` sorted in non-decreasing order and a `target`, and must decide whether `target` occurs more than `n/2` times. The naive trap is a linear count - correct, but it throws away the sortedness, and with values up to `10^9` there is no counting array to lean on. Sortedness means all copies of `target` sit in one contiguous block, so the count is just the block's width, and its two boundaries can be found by binary search.

## The key observation

Define `search(x)` as the first index whose value is `>= x` (a lower bound). Then `left = search(target)` is the first occurrence of `target`, and `right = search(target + 1)` is the first element greater than `target` - an upper bound, valid because values are integers. The number of occurrences is `right - left`, and `target` is a majority exactly when that exceeds `n / 2`.

## Approach

- Binary search for `target` over the half-open range `[lo, hi)`: if `nums[mid] >= target` shrink `hi = mid`, else `lo = mid + 1`. Return `lo`.
- Repeat the same search with `target + 1`.
- Compare `right - left > n // 2`.

```text
search(x):
    lo = 0; hi = n
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= x: hi = mid
        else: lo = mid + 1
    return lo

left = search(target)
right = search(target + 1)
return right - left > n // 2
```

Both searches return the first position where the predicate `nums[pos] >= x` holds: every position left of `lo` is known to hold a smaller value, and the invariant keeps the answer inside `[lo, hi)`, which shrinks until it is a single point. Since the array is sorted and values are integers, the positions `>= target` and `< target + 1` coincide, so the difference is exactly the multiplicity of `target`. If `target` is absent, `left == right` and the count is 0.

## Complexity

- **Time:** `O(log n)` - two binary searches.
- **Space:** `O(1)`.

## Edge cases

- `target` absent: count 0, returns `false`.
- Every element equal to `target`: count `n`, returns `true`.
- `n = 1`: a present `target` gives `1 > 0`, returns `true`.
- Large values: `target + 1 <= 10^9 + 1` fits in 32 bits, so the upper bound is safe.
- A block of exactly `n/2` occurrences fails the strict `>` comparison.
