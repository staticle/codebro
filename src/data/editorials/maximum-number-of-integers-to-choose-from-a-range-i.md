Choose as many integers as possible from $[1, n]$, each at most once, none from `banned`, with total sum at most `maxSum`. Every chosen integer is worth exactly 1, so this is a knapsack where the profit per unit of cost is best for the smallest values - which makes a greedy sweep valid. The traps are a knapsack DP over `maxSum` (up to $10^9$) and forgetting that `banned` may contain duplicates or values above `n`.

## The key observation

If some set of $t$ allowed integers fits within `maxSum`, then the $t$ smallest allowed integers also fit - their sum is no larger. So the optimal answer is obtained by taking allowed values in increasing order until the next one would exceed the budget.

## Approach

- Put `banned` into a hash set, which makes duplicates and out-of-range values harmless.
- Scan `i = 1..n` with a running sum `s`: stop as soon as `s + i > maxSum` (all later values are larger), skip banned values, otherwise take `i`.

```text
ban = set(banned)
ans = 0, s = 0
for i in 1..n:
    if s + i > maxSum: break
    if i not in ban:
        ans += 1
        s += i
return ans
```

The greedy maintains the invariant that after considering $i$, `s` is the minimum possible sum of `ans` chosen integers from $[1, i]$. By the observation, if any $t$-element solution exists, the greedy's first $t$ picks have sum at most that solution's, so it never falls behind the optimum. It always produces a valid set, so its count is exactly the maximum. Breaking early is safe because both `s` and `i` only grow: if `s + i > maxSum`, no later candidate can fit either.

## Complexity

- **Time:** $O(n + |banned|)$ - one pass plus building the set.
- **Space:** $O(|banned|)$ for the set.

## Edge cases

- Every value in $[1, n]$ banned: the loop skips them all, returns 0.
- `maxSum` smaller than the smallest allowed value: returns 0 immediately.
- `banned` values above `n`: never matched, ignored.
- Duplicates in `banned`: deduplicated by the set.
- `maxSum` huge: all allowed values are taken, at most `n`.
- `1` banned: the scan skips 1 and starts taking from 2.
