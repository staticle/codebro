You are given `finalSum` up to `10^10` and must split it into as many distinct positive even integers as possible, returning the parts (in any order) or an empty list when no split exists. Two immediate facts narrow the problem: an odd sum cannot be a sum of even numbers at all, and any even sum of at least 2 can be split (at worst as itself). The naive traps are a subset-sum or knapsack DP over a sum of `10^10` - impossible - and greedily taking the largest even numbers first, which produces the *fewest* parts instead of the most.

## The key observation

If a split has `k` distinct positive even parts, its sum is at least `2 + 4 + ... + 2k = k(k + 1)`. So `k(k + 1) <= finalSum` is a hard upper bound on the number of parts, and taking the smallest evens `2, 4, ..., 2k` achieves it for the largest `k` satisfying the bound. The greedy "take the next smallest even while it fits" is therefore optimal by construction.

## Approach

Walk `x = 2, 4, 6, ...`, subtracting `x` from the remaining sum and appending it while `x <= remaining`. When the next even no longer fits, add the remainder to the last part.

```text
if finalSum is odd:
    return []
ans = []
x = 2
while x <= finalSum:
    finalSum -= x
    ans.append(x)
    x += 2
ans[last] += finalSum
return ans
```

The invariant is that after taking `t` parts, `ans = [2, 4, ..., 2t]` and `finalSum` equals the original sum minus `t(t + 1)`, which is non-negative. The loop stops when the next even `2t + 2` exceeds the remainder, so the remainder is even and at most `2t + 1`, hence at most `2t`. Folding it into the last part keeps the total correct and keeps the parts distinct: the last part becomes `2t + remainder >= 2t`, which is larger than every earlier part, all of which are at most `2t - 2`. The number of parts is the largest `k` with `k(k + 1) <= finalSum`, matching the lower-bound construction, so it is maximal.

## Complexity

- **Time:** `O(sqrt(finalSum))` - the loop runs about `sqrt(finalSum)` times, at most roughly `10^5` iterations.
- **Space:** `O(sqrt(finalSum))` for the returned parts.

## Edge cases

- Odd `finalSum`, e.g. 7: returns `[]`.
- `finalSum = 2`: returns `[2]`.
- `finalSum = 4`: returns `[4]` - `2 + 2` is not allowed since parts must be distinct.
- `finalSum = 6`: returns `[2, 4]`.
- `finalSum = 12`: returns `[2, 4, 6]`.
- `finalSum = 10^10`: about `10^5` parts; the last one absorbs the remainder.
