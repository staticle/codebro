Pick the smallest positive integer `divisor` such that the sum of `ceil(nums[i] / divisor)` over the array is at most `threshold`. The array can hold `5 * 10^4` values up to `10^6`, so the naive trap - trying every divisor from `1` upward and recomputing the sum - is `O(max(nums) * n)`, far too slow. The crucial property is monotonicity: raising the divisor can only lower every rounded term, so the sum never increases. That turns "smallest divisor that works" into a boundary search, which binary search finds in `O(log max(nums))` predicate evaluations.

## Approach

1. Define the predicate `ok(d)`: `sum(ceil(x / d) for x in nums) <= threshold`.
2. Compute the ceiling with integer arithmetic, `(x + d - 1) // d`, never floating point.
3. Binary search for the first `d` in `[1, max(nums)]` where `ok(d)` is true. The reference implements this with `bisect_left(range(max(nums)), True, key=ok) + 1`: index `v` represents divisor `v + 1`, hence the `v += 1` at the top of the predicate, and the `+ 1` converts the index back to a divisor.
4. Return that divisor.

```text
ok(d):
    return sum((x + d - 1) / d for x in nums) <= threshold   // integer division

lo = 1, hi = max(nums)
while lo < hi:
    mid = (lo + hi) / 2
    if ok(mid): hi = mid
    else: lo = mid + 1
return lo
```

The predicate is monotone in `d`: for `d' > d`, `x/d' <= x/d`, so `ceil(x/d') <= ceil(x/d)` for every `x`, and the whole sum can only shrink. Therefore the set of working divisors is a suffix of `[1, max(nums)]`, and binary search on a monotone boolean is exactly what `bisect_left` computes. A divisor always exists in that range: at `d = max(nums)` every term is `1`, the sum is `nums.length`, and the constraints guarantee `nums.length <= threshold`. Divisor `1` is the smallest positive candidate, so the boundary found is the global minimum.

## Complexity

- **Time:** `O(n log M)` where `M = max(nums)` - each of the `O(log M)` binary-search steps sums over the array once.
- **Space:** `O(1)` extra - the search range is generated lazily and only the running sum is kept.

## Edge cases

- `threshold = nums.length`: the answer is `max(nums)`, since that divisor makes every term `1`.
- `threshold` at least the sum of `nums`: divisor `1` already works, so the answer is `1`.
- All elements equal to `1`: `max(nums) = 1`, the range has a single index, and the answer is `1`.
- A single element: the answer is `1` when `threshold >= nums[0]`, otherwise the smallest `d` with `ceil(nums[0]/d) <= threshold`.
- Large values: `(x + d - 1)` is at most about `2 * 10^6`, so no overflow in 32-bit arithmetic, and no floating-point rounding error.
- Duplicate values: each copy is summed independently, which is correct.
- The predicate is evaluated at `d = max(nums)` at the last index, and it is always true, so the search never runs off the end.
