Pick a multiset from the first `m` primes - each usable any number of times - whose sum is exactly `n`, and minimize its size; return `-1` if no multiset works. Both bounds are 1000, so the state space is tiny, but the obvious greedy ("keep taking the largest prime that fits") is wrong: for `n = 6` with primes `{2, 3, 5}` it grabs `5`, gets stuck at the leftover `1`, and misses the optimal `3 + 3`. Trying all multisets is exponential. This is exactly coin change with prime denominations, unlimited supply and a minimum-coin objective.

## The key observation

Any prime larger than the remaining target can never be used, so only the first `m` primes matter, and only those up to `n` do any work. A DP over amounts, adding primes one denomination at a time, explores each usable multiset exactly once in polynomial time.

## Approach

- Generate the first `m` primes (trial division against the primes already found is plenty at this size).
- Let `f[0] = 0` and `f[i] = infinity` for `i > 0`.
- For each prime `x`, relax amounts ascending, `i` from `x` to `n`: `f[i] = min(f[i], f[i - x] + 1)`.
- Return `f[n]`, or `-1` if it is still infinite.

```text
primes = first m primes
f[0] = 0
f[1 .. n] = infinity
for x in primes:
    for i in x .. n:
        f[i] = min(f[i], f[i - x] + 1)
return f[n] < infinity ? f[n] : -1
```

The ascending inner loop is the load-bearing detail: it lets `f[i - x]` already include `x`, which is what allows a prime to be reused. Running the loop descending would be the classic 0/1-knapsack bug, silently limiting every prime to one use.

The invariant is that after the outer loop has processed all primes up to `x`, `f[i]` is the minimum number of primes from that set (unlimited use) summing to `i`, or infinity if `i` is unreachable. Initially only `0` is reachable with zero coins. When `x` is added, an optimal multiset for `i` either avoids `x` - already captured by `f[i]` - or contains it at least once, leaving an optimal multiset for `i - x` from the same set, which the ascending loop has already computed. Induction over primes and amounts gives the optimum at `f[n]`.

## Complexity

- **Time:** `O(m * n)` for the DP, plus generating the primes (negligible at these bounds).
- **Space:** `O(n)` for the DP table.

## Edge cases

- `n = 1`: impossible with primes, `-1`.
- Odd `n` with only the prime `2` available (`m = 1`): `-1`.
- Even `n` with `m >= 1`: always reachable using `2`s.
- `n` itself among the first `m` primes: answer `1`.
- Primes larger than `n` in the list: the inner loop simply never runs for them.
- `m = 1000` with a small `n`: the extra denominations are ignored by the loop bound.
