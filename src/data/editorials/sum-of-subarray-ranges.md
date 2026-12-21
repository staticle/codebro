For every contiguous subarray, the range is its maximum minus its minimum, and we need the sum of those ranges. There are `O(n^2)` subarrays, and recomputing a minimum and maximum for each one would make the solution `O(n^3)`. The array length is at most 1000, so an `O(n^2)` traversal is comfortable; the key is to update the two extremes incrementally as the right endpoint moves.

## Approach

Fix the left endpoint `i` and initialize `mi = mx = nums[i]`. Extend the right endpoint `j` from `i+1` to `n-1`, updating `mi = min(mi, nums[j])` and `mx = max(mx, nums[j])`. Every step has now seen exactly the subarray `nums[i..j]`, so add `mx - mi` to the answer. Singletons have range zero and are skipped by starting the inner loop at `i+1`; the outer loop can therefore stop at `n-2`.

```text
ans = 0
for i from 0 to n-2:
    mi = nums[i]
    mx = nums[i]
    for j from i+1 to n-1:
        mi = min(mi, nums[j])
        mx = max(mx, nums[j])
        ans += mx - mi
return ans
```

The invariant is that just before processing `j`, `mi` and `mx` are the minimum and maximum of `nums[i..j-1]`; after folding in `nums[j]` they describe `nums[i..j]`. Each subarray of length at least two has a unique pair `(i, j)` with `i < j`, so it is counted exactly once, while length-one subarrays contribute zero. Summing all ranges is therefore exact. The `O(n)` monotonic-stack follow-up is not used by the reference; the quadratic enumeration is sufficient for these constraints.

## Complexity

- **Time:** `O(n^2)` - each pair of endpoints is processed once with constant work.
- **Space:** `O(1)` extra beyond the input.

## Edge cases

- `n == 1`: there is no subarray of length two, so the answer is `0`.
- All values equal: every range is zero.
- All values distinct and increasing: the range of `nums[i..j]` is `nums[j] - nums[i]`.
- Negative values: `min` and `max` handle them normally; the range is still nonnegative.
- Duplicates: they do not affect the incremental extremes.
- Large values and many subarrays: the total can exceed 32-bit range, which the C++ reference handles with `long long`.
