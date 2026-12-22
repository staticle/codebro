Primes up to `n` (`n` up to $10^6$), choose a subset with sum at most `s` (up to $10^9$) maximizing the number chosen, returned sorted. The trap is a subset-sum or knapsack DP over the budget: `s` is far too large for that, and the objective is the count, not the sum, which suggests a greedy exchange instead.

## The key observation

To maximize how many primes fit, always take the smallest ones. For any count `k`, the cheapest `k`-prime subset is the `k` smallest primes, so `k` is feasible exactly when their sum is at most `s`. The answer is therefore the longest prefix of the sorted prime list whose sum fits.

## Approach

Sieve the primes up to $10^6$ once (Eratosthenes: mark multiples from `i * i`), then walk them in increasing order, appending `p` to the answer while `p <= n` and `p <= remaining budget`, subtracting as you go. Stop at the first prime that violates either bound - all later primes are larger, so none can fit.

```text
primes = sieve(10^6)          # once, at module level

maxPrimes(n, s):
    ans = []
    for p in primes:
        if p > n or p > s:
            break
        ans.append(p)
        s -= p
    return ans
```

The invariant is that `ans` holds the smallest `k` primes that fit in the original budget, where `k` is the count reached so far. If the loop stops at prime `p`, the sum of the `k + 1` smallest primes exceeds the budget, so no `k + 1` primes fit; since `ans` itself fits, `k` is maximal. Because primes are processed in increasing order, the returned list is already sorted.

## Complexity

- **Time:** $O(N \log \log N)$ for the sieve with $N = 10^6$, then $O(\pi(n))$ per query.
- **Space:** $O(N)$ for the sieve and $O(\pi(n))$ for the answer.

## Edge cases

- `s < 2` or `n < 2`: no prime fits, returns `[]`.
- Huge `s`: all primes up to `n` are returned.
- `n = 7, s = 20`: all four primes (sum 17) fit.
- The `p > s` check uses the remaining budget, not the original one.
