Count quadruples of indices `a < b < c < d` with `nums[a] + nums[b] + nums[c] == nums[d]`. The order is on indices, not values, so sorting the array or using two pointers destroys the condition - the array must be read in its original order. With `n` at most 50 there are `C(50,4) = 230300` index quadruples, so the honest four-loop enumeration is fast enough; the trap is over-engineering, or deduplicating by value, which would undercount repeated numbers.

## Approach

Enumerate every quadruple once with four nested loops, using bounds that keep room for the remaining indices.

- `a` runs to `n - 4`, `b` to `n - 3`, `c` to `n - 2`, `d` to `n - 1`.
- Increment the answer whenever `nums[a] + nums[b] + nums[c] == nums[d]`.

```text
ans = 0
for a in 0 .. n-4:
    for b in a+1 .. n-3:
        for c in b+1 .. n-2:
            for d in c+1 .. n-1:
                if nums[a] + nums[b] + nums[c] == nums[d]:
                    ans += 1
return ans
```

The loops generate each strictly increasing quadruple of indices exactly once - `a` fixed at its position, then `b` after it, and so on - so the count is over index choices, and equal values at different positions are counted separately, as the examples with repeated `1`s require. Every candidate quadruple is tested against the exact predicate and the answer is a sum of indicators, so the result is the number of special quadruplets. For larger `n` the same predicate could be checked in `O(n^2)` by fixing the split at `c`, keeping a hash map of sums `nums[a] + nums[b]` for `a < b < c`, and looking up `nums[d] - nums[c]` for each `d > c`; at `n <= 50` that machinery is unnecessary.

## Complexity

- **Time:** `O(n^4)` - exactly `C(n, 4)` iterations, about 230 thousand at the limit.
- **Space:** `O(1)` besides the counter.

## Edge cases

- `n = 4`: the single quadruple `(0, 1, 2, 3)` decides the answer 0 or 1.
- Repeated values: each index combination counts, e.g. `[1,1,1,3,5]` gives 4.
- No matching sum: returns 0.
- The last element participates only as `d`, since nothing follows it.
- All elements equal: `nums[a] + nums[b] + nums[c]` is `3x` against `x`, so no quadruple matches for positive values.
