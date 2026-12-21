For each query `[l, r]` we ask whether `nums[l..r]` can be rearranged into an arithmetic sequence. The naive traps are testing permutations, or sorting every queried range - the latter is $O(m \cdot n \log n)$ and wasteful. A subarray can be rearranged arithmetically if and only if its values form a complete grid with a common difference, and that grid is determined by the minimum, the maximum and the length - so one set plus two extrema answer each query in linear time.

## Approach

- For a query `[l, r]`, let `len = r - l + 1`; build a set of the values and track `lo` and `hi`.
- If `(hi - lo)` is not divisible by `len - 1`, return false - no integer common difference fits.
- Otherwise `d = (hi - lo) / (len - 1)`; check that `lo + i * d` is in the set for every `i` from 0 to `len - 1`.
- Answer true only if all expected values are present.

```text
check(l, r):
    len = r - l + 1
    s = set(nums[l..r])
    lo = min(nums[l..r]); hi = max(nums[l..r])
    if (hi - lo) mod (len - 1) != 0: return false
    d = (hi - lo) / (len - 1)
    for i in 0 .. len-1:
        if lo + i*d not in s: return false
    return true

return [check(l[i], r[i]) for i in 0 .. m-1]
```

If a rearrangement is arithmetic, its sorted form has `len` terms spanning from `lo` to `hi`, so the total span is `(len - 1) * d` with integer `d` - hence the divisibility test is necessary, and the expected set is exactly `{lo, lo+d, ..., hi}`. Every value of the subarray must be one of those terms, and conversely if the expected set is contained in the values (with the right count) they can be sorted into that sequence. The set check verifies containment of all `len` expected terms. Duplicates only make this stricter: a set of fewer than `len` distinct values cannot contain `len` distinct expected terms when `d > 0`, so it returns false - correct, because an arithmetic sequence with positive difference has no duplicates. When `hi == lo`, `d = 0` and all terms equal `lo`, which is present, so a constant subarray is correctly accepted.

## Complexity

- **Time:** $O(m \cdot n)$ worst case - each query scans its range once to build the set and once to test terms; with $n, m \le 500$ this is at most about $1.25 \times 10^5$ operations.
- **Space:** $O(n)$ for the per-query set.

## Edge cases

- Length two: `len - 1 = 1`, any difference divides, and both terms are present - always true.
- All elements equal: `d = 0`, every expected term is `lo`, returns true.
- Duplicates in a non-constant range: some expected grid value is missing, returns false.
- Negative values: the arithmetic is identical; `d` stays non-negative because `hi >= lo`.
- Large gaps: a span not divisible by `len - 1` is rejected before any set lookup.
