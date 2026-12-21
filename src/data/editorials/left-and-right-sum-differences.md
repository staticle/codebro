For each index, return `|leftSum[i] - rightSum[i]|`, where `leftSum` is the sum of everything before `i` and `rightSum` the sum of everything after it, both 0 at the ends. With `n` up to 1000, recomputing both sums per index is `O(n^2)` and passes, but a single pass is just as simple. Building both arrays explicitly also works, yet it doubles the bookkeeping for no benefit: two running sums carry the same information.

## Approach

Compute the total once, then sweep: keep `right` as the sum of the not-yet-processed suffix (including the current element) and `left` as the sum of everything already passed. At each `x`: subtract `x` from `right`, append `|left - right|`, then add `x` to `left`.

```text
left = 0
right = sum(nums)
ans = []
for x in nums:
    right -= x
    ans.append(abs(left - right))
    left += x
return ans
```

Invariant: at the start of each iteration, `left` is the sum of the elements before the current one and `right` is the sum of the elements from the current one onward. Subtracting `x` makes `right` the strict suffix sum, so `|left - right|` is exactly the requested value; adding `x` to `left` restores the invariant for the next iteration. The first iteration has `left = 0` and the last leaves `right = 0`, matching the boundary definitions.

## Complexity

- **Time:** `O(n)` - one pass over `nums`.
- **Space:** `O(1)` extra besides the output array.

## Edge cases

- `nums = [1]`: `right` becomes 0, answer `[0]`.
- Two elements `[a, b]`: answer `[b, a]`.
- All elements equal: the answer is symmetric, mirroring around the center.
- Large values: the total can reach `10^8`, fine in 32 bits, but wider accumulators are safe.
- Elements in any order: the sweep relies only on the running sums, not on sortedness.
- Zeros (outside the stated constraints) change nothing.
