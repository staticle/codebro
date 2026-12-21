Given a circular array, return the largest absolute difference between two adjacent elements - and in a circle the last and first elements are adjacent too. With `n <= 100` and values in `[-100, 100]`, this is a warm-up; the only real traps are forgetting the wrap-around pair and taking a signed difference instead of an absolute one. A circular array of length `n` has exactly `n` adjacent pairs: `(i, i+1)` for `i < n-1`, plus `(n-1, 0)`.

## Approach

Cover the `n - 1` consecutive pairs with one left-to-right loop and seed the answer with the wrap pair:

- `ans = |nums[0] - nums[n-1]|`
- For `i` from 1 to `n-1`: `ans = max(ans, |nums[i] - nums[i-1]|)`
- Return `ans`

```text
n = len(nums)
ans = abs(nums[0] - nums[n - 1])
for i in 1 .. n-1:
    ans = max(ans, abs(nums[i] - nums[i - 1]))
return ans
```

The pairs examined are exactly `{(i-1, i) : 1 <= i <= n-1}` from the loop together with `{(n-1, 0)}` from the initialization - all `n` adjacencies of the circle, each once. Since `ans` is the maximum of their absolute differences, it is the required maximum. Absolute difference is symmetric, so the direction in which a pair is written does not matter.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)`.

## Edge cases

- `n == 2`: the wrap pair and the single consecutive pair are the same two elements, so both contribute the same value.
- All elements equal: every difference is 0.
- The maximum may be the wrap pair, e.g. `[1, 2, 4]` gives 3 from `|1 - 4|`.
- Negative values: `[-5, -10, -5]` gives 5; the absolute value handles mixed signs.
- In fixed-width languages, subtract in a wide enough type before taking the absolute value (the C version casts to `long long`).
