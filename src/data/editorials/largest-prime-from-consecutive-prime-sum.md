Find the largest prime less than or equal to `n` (`n <= 5 * 10^5`) that equals the sum of one or more consecutive primes starting from 2 - that is, a prime among the prefix sums `2, 2+3, 2+3+5, ...` - or `0` if none exists. The trap is checking primality and the prefix-sum representation for every number up to `n`, or rebuilding the sieve per query; the candidate set is tiny and can be prepared once.

## The key observation

The candidates are exactly the prefix sums of the prime sequence, and those grow fast: the sum of the first few hundred primes already passes `5 * 10^5`, so only a handful of prefixes are in range. Filter them with a single sieve - keep a prefix sum when the sum itself is prime - and the kept list is strictly increasing, since every added prime is positive. "Largest candidate at most `n`" then becomes a binary search over that list.

## Approach

The reference sieves once up to `5 * 10^5`, walks the primes accumulating `t`, breaks as soon as `t` exceeds the bound, and appends `t` to a list `s` (seeded with `0`) whenever `is_prime[t]` holds. Each query binary-searches `s` for the rightmost entry at most `n` (`bisect_right(s, n) - 1`; the JS version searches for `n + 1`, which is equivalent).

```text
is_prime = sieve of Eratosthenes up to 5 * 10^5
s = [0]; t = 0
for x in primes ascending:
    t += x
    if t > 5 * 10^5: break
    if is_prime[t]: s.append(t)

largestPrime(n):
    return the largest element of s that is <= n   (binary search)
```

Every element of `s` is a prime prefix sum, and every prime prefix sum at most `5 * 10^5` is appended before the break triggers, so `s` contains exactly the valid candidates. Since `s` is strictly increasing, the binary search returns the largest candidate at most `n`, which is the answer; the leading `0` is a sentinel that makes the result `0` when no positive candidate fits (`n = 1`), matching the required fallback. "One or more" primes is covered because the first prefix sum, `2` itself, is a candidate.

## Complexity

- **Time:** `O(mx log log mx)` for the sieve with `mx = 5 * 10^5`, then `O(log |s|)` per query.
- **Space:** `O(mx)` for the sieve; `s` holds only a few dozen entries.

## Edge cases

- `n = 1`: no candidate fits, the sentinel returns `0`.
- `n = 2`: returns `2`, the single-prime prefix.
- Composite prefix sums such as `10` and `28` are filtered out by the sieve lookup.
- Prefix sums beyond `5 * 10^5` never matter because `n` is bounded by `5 * 10^5`.
- The list is built once at module load; every query is a pure lookup with no recomputation.