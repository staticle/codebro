An array holds `n - 2` special numbers, one element equal to their sum, and one outlier. Return the largest possible outlier. The values are small (`[-1000, 1000]`) but `n` reaches `10^5`, so trying every (sum, outlier) pair is `O(n^2)`; the sum identity turns each candidate into a constant-time test.

## The key observation

Let `S` be the total and `x` a candidate outlier. The remaining elements consist of the specials plus their sum, so `S - x` equals twice the special sum `T`. Therefore `x` can be the outlier only if `S - x` is even and `T = (S - x) / 2` occurs in the array - at an index other than `x`'s.

## Approach

- Compute `S = sum(nums)` and a frequency map.
- For each distinct value `x`, let `t = S - x`.
- Skip when `t` is odd or `t / 2` is absent.
- If `x == t / 2`, the outlier and the sum element need distinct indices, so require `count(x) > 1`.
- Track the maximum accepted `x`.

```text
S = sum(nums)
cnt = frequencies of nums
ans = -infinity
for x, v in cnt:
    t = S - x
    if t is odd or cnt[t / 2] == 0:
        continue
    if x != t / 2 or v > 1:
        ans = max(ans, x)
return ans
```

Necessity follows from the sum identity: a realizable outlier always satisfies the parity, presence and distinct-index conditions. For sufficiency, if `T` occurs at an index distinct from `x`, keep `x` as the outlier and one `T` as the sum element; the other `n - 2` elements are the specials, and their sum is `S - x - T = T`, so the configuration is valid. Thus the accepted set is exactly the realizable outliers, and maximizing over it gives the answer. The constraints guarantee at least one exists, so `ans` is never the sentinel.

## Complexity

- **Time:** `O(n)` expected - one sum and one pass over the distinct values.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- Negative values work unchanged; the sentinel must be below every possible value.
- Duplicates: `x == t / 2` is accepted only with two copies, one for each role.
- `t` odd or `t / 2` missing: the candidate is skipped.
- `[1,1,1,1,1,5,5]`: both `5`s are used - one as the sum, one as the outlier - giving `5`.
- `[-2,-1,-3,-6,4]`: `4` is the largest outlier even though it is positive in an otherwise negative array.
