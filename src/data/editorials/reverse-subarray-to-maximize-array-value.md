The value of the array is the sum of absolute differences between adjacent elements, and one subarray may be reversed. Reversing a subarray reverses its internal adjacencies but keeps the same multiset of pairs, so only the adjacencies at the cut change - at most two of them. The naive trap is trying all $O(n^2)$ subarrays and recomputing the value in $O(n)$: $O(n^2)$ is too slow for $n = 3 \cdot 10^4$, and the cut observation reduces the problem to optimizing a handful of boundary terms in $O(n)$.

## The key observation

Reversing `[l, r]` replaces the boundary pairs `(nums[l-1], nums[l])` and `(nums[r], nums[r+1])` with `(nums[l-1], nums[r])` and `(nums[l], nums[r+1])`. Two shapes exist:

- Touching an end. For a prefix `[0, i]` the gain is `|nums[0] - nums[i+1]| - |nums[i] - nums[i+1]|`; for a suffix `[i+1, n-1]` it is `|nums[i] - nums[n-1]| - |nums[i] - nums[i+1]|`.
- Strictly interior, with left pair `(a, b) = (nums[l-1], nums[l])` and right pair `(c, d) = (nums[r], nums[r+1])`: the gain is `|a - c| + |b - d| - |a - b| - |c - d|`.

For the interior case, use $|u - v| = \max(u - v,\; v - u)$. Fixing the two signs $k_1, k_2$ gives $k_1(a-c) + k_2(b-d)$, which separates into a term depending only on the left pair minus a term depending only on the right pair. Over all adjacent pairs $(x, y)$:

$$\text{best gain}(k_1, k_2) = \max_i\big(k_1 x_i + k_2 y_i - |x_i - y_i|\big) - \min_j\big(k_1 x_j + k_2 y_j + |x_j - y_j|\big)$$

The four sign pairs are $(1,-1)$, $(-1,-1)$, $(-1,1)$, $(1,1)$. The gain is symmetric in the two pairs, so if the maximizing pair lies to the right of the minimizing one, reverse between them instead to realize the same gain.

## Approach

1. Compute the base value `s`; initialize `ans = s`.
2. For every adjacent pair, apply the two end-touching formulas.
3. For each sign pair, scan all adjacent pairs keeping `mx` and `mi`, then improve `ans` by `max(mx - mi, 0)`.
4. Return `ans`.

```text
s = sum over i in 0 .. n-2 of |nums[i] - nums[i+1]|
ans = s
for i in 0 .. n-2:
    x, y = nums[i], nums[i+1]
    ans = max(ans, s + |nums[0] - y| - |x - y|)
    ans = max(ans, s + |nums[n-1] - x| - |x - y|)
for (k1, k2) in [(1,-1), (-1,-1), (-1,1), (1,1)]:
    mx = -inf; mi = inf
    for i in 0 .. n-2:
        x, y = nums[i], nums[i+1]
        p = k1*x + k2*y
        q = |x - y|
        mx = max(mx, p - q)
        mi = min(mi, p + q)
    ans = max(ans, s + max(mx - mi, 0))
return ans
```

Every reversal is either end-touching or interior, so its value is `s` plus one of the gains enumerated above; conversely each enumerated gain is realizable by some reversal, and the `0` term keeps the option of not improving. Therefore `ans` is the maximum over all choices.

## Complexity

- **Time:** `O(n)` - one pass for `s`, one for the end cases, and four for the sign pairs: a constant number of linear scans.
- **Space:** `O(1)` - only running sums and the extrema.

## Edge cases

- `n = 2`: only one adjacent pair; reversing it changes nothing and the answer is `|nums[0] - nums[1]|`.
- All values equal: every gain is 0.
- Negative values: absolute differences handle them; no monotonicity is assumed.
- No improving reversal exists: `mx - mi` is negative and the `0` term keeps `s`.
