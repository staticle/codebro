Choose exactly one subarray to multiply - or divide, using floor for positive values and ceiling for negative ones, i.e. truncation toward zero - by `k`, then report the maximum subarray sum of the resulting array. The operation subarray and the summed subarray may differ and may overlap; `n <= 10^5`. Trying every pair of subarrays is `O(n^4)` (or `O(n^3)` with running sums), and treating the two subarrays as disjoint misses the cases where the summed range swallows the operation.

## The key observation

Read the final summed subarray as three consecutive parts: a plain prefix, the operation block (multiplied or divided), and a plain suffix - any of them possibly empty, though the whole must be non-empty. Four DP states track where the current subarray ending at `i` sits relative to the operation block.

## Approach

- `f[i][0]`: subarray ending at `i` with no operation applied - plain Kadane: `max(f[i-1][0], 0) + x`.
- `f[i][1]`: the operation covers a suffix of the subarray (`* k`): `max(f[i-1][0], f[i-1][1], 0) + x * k`.
- `f[i][2]`: the same shape with division: `max(f[i-1][0], f[i-1][2], 0) + x / k`, where integer division truncates toward zero - exactly the required floor-for-positive, ceiling-for-negative rule.
- `f[i][3]`: the operation covers a prefix and the current element is plain: `max(f[i-1][1], f[i-1][2], f[i-1][3]) + x`.
- The answer is the maximum over every `f[i][j]`.

```text
f[0] = [0, -inf, -inf, -inf]
ans = -inf
for each x in nums:
    f0 = max(f[0], 0) + x
    f1 = max(f[0], f[1], 0) + x * k
    f2 = max(f[0], f[2], 0) + trunc(x / k)
    f3 = max(f[1], f[2], f[3]) + x
    f = [f0, f1, f2, f3]
    ans = max(ans, f0, f1, f2, f3)
return ans
```

The transitions enumerate exactly how a subarray can grow by one element. State `0 -> 1` starts the operation block mid-subarray, preserving the plain prefix; `1 -> 1` extends it; `1 -> 3` (and `2 -> 3`) hangs a plain suffix off it, so `0 -> 1 -> 3` realizes plain-prefix + operation + plain-suffix with the block strictly inside. The fresh-start option (the `0` inside states 1 and 2) covers operation = whole subarray. Transitions never enter state 1 or 2 from state 3, so a second operation block is impossible, and state 0 alone covers the case where the operation lies entirely outside the summed subarray. Every reachable state value is an achievable sum, and every achievable configuration maps to some state path; the `-inf` seed and the fact that only `i >= 1` rows feed `ans` keep the subarray non-empty.

## Complexity

- **Time:** `O(n)`.
- **Space:** `O(n)` for the table, reducible to `O(1)` by keeping only the previous row.

## Edge cases

- `k = 1`: the operation is the identity; the answer is the plain maximum subarray sum.
- All-negative arrays: dividing toward zero can improve an element (with `k = 2`, `-5` becomes `-2`).
- `n = 1`: the answer is the best of `x`, `x * k`, and `trunc(x / k)`.
- Sums reach `10^5 * 10^5 * 10^5 = 10^15`: accumulate in 64-bit integers.
