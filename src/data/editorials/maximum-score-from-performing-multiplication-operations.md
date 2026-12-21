You have `nums` of length `n` and `multipliers` of length `m <= n`, and must perform exactly `m` operations: take either end of `nums`, multiply it by `multipliers[k]`, add it to the score, and remove it. A search over left/right choices is `2^m`, hopeless at `m = 300`. The constraint that matters is that `m` is small while `n` can be `10^5`: only the first `m` elements from each end are ever reachable.

## The key observation

After `k` operations exactly `k` elements have been removed - `l` from the left and `k - l` from the right - so the remaining subarray is `nums[l .. n-1-(k-l)]`, determined by `l` and `k` alone. There are only `O(m^2)` distinct states, not `2^m`: many different orders of choices reach the same subarray, and the future depends only on the subarray and which multiplier comes next.

## Approach

Memoize `f(i, j, k)`: the best additional score from `nums[i..j]` using multipliers from index `k` onward. The base case `k == m` (or an empty range) returns 0. Otherwise take the better of two choices:

- left end: `nums[i] * multipliers[k] + f(i+1, j, k+1)`
- right end: `nums[j] * multipliers[k] + f(i, j-1, k+1)`

The answer is `f(0, n-1, 0)`. Because `k = i + (n-1-j)`, the pair `(i, j)` already determines `k`, so caching on the pair collapses the exponential tree; `i` never passes `m` and `j` never drops below `n-1-m`.

```text
m = len(multipliers); n = len(nums)
memo = {}
f(i, j, k):
    if k == m: return 0
    if (i, j) in memo: return memo[(i, j)]
    best = max(nums[i] * multipliers[k] + f(i+1, j, k+1),
               nums[j] * multipliers[k] + f(i, j-1, k+1))
    memo[(i, j)] = best
    return best
return f(0, n-1, 0)
```

The recurrence is correct by induction on the remaining operations `m - k`. Any strategy from state `(i, j, k)` begins by taking one of the two ends, and the rest is a strategy for the resulting smaller subarray with `k+1`; the recurrence takes the maximum over exactly those two possibilities, so it equals the optimal value. The base case has nothing left to decide, and its value is 0.

## Complexity

- **Time:** `O(m^2)` - there are at most `(m+1)^2` states, each doing constant work.
- **Space:** `O(m^2)` for the memo table plus `O(m)` recursion depth.

`n` affects only indexing, not the state count, which is why the approach survives `n = 10^5`.

## Edge cases

- `m = 1`: only the two ends are compared.
- `m = n`: the whole array is consumed, so no element is ever left unused.
- All multipliers negative: exactly `m` operations are still mandatory; the DP never stops early.
- Negative values with negative multipliers: the DP compares actual signed scores, so it handles sign flips without special cases.
- `n` much larger than `m`: middle elements are unreachable and never considered.
