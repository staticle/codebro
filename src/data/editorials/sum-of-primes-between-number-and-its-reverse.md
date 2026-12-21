Let `r` be `n` with its digits reversed; sum every prime in `[min(n, r), max(n, r)]` inclusive. The constraint is tiny - $n \le 1000$ - so the real work is not performance but bookkeeping: getting the range endpoints right and knowing that `1` is not prime.

## The key observation

Reversing digits can shrink a number (`10` -> `1`) or grow it (`123` -> `321`), so the interval is `[min(n, r), max(n, r)]`, and both endpoints are included. Because every input is at most `1000` and any reversal of such a number is also at most `1000`, a single sieve up to the fixed limit `1000` answers every query - precompute once at module level, then each call is a scan of at most a few hundred candidates. Reversal itself is cheapest done through the decimal string: `int(str(n)[::-1])` discards leading zeros naturally, which is exactly why `10` reverses to `1`.

## Approach

- Sieve of Eratosthenes up to `1000`: mark multiples of each prime `i` starting at `i * i`, with `0` and `1` marked non-prime.
- Per query: `r = int(str(n)[::-1])`, `low = min(n, r)`, `high = max(n, r)`.
- Sum `x` over `low..high` where `is_prime[x]` holds.

```text
is_prime = sieve up to 1000 (0 and 1 not prime)
sumOfPrimesInRange(n):
    r = int(reverse digits of n)
    low = min(n, r), high = max(n, r)
    return sum(x for x in low..high if is_prime[x])
```

The invariant is that after the sieve, `is_prime[x]` is true exactly for primes up to `1000`, and every number in any query range is at most `1000`, so no lookup is ever out of bounds. The range covers both endpoints and is direction-agnostic thanks to `min`/`max`, and the summation tests each candidate against the precomputed table, so membership is exact - `1` is excluded by the sieve's base marking, not by a special case in the loop.

## Complexity

- **Time:** $O(1000 \log \log 1000)$ once for the sieve, then $O(1)$ per query (range length at most `1000`).
- **Space:** $O(1000)$ for the sieve.

## Edge cases

- Palindromic `n`, such as `8` or `11`: the range is a single value; `8` yields `0` because it is composite.
- `n = 10`: reverses to `1`, range `[1, 10]`, primes `2 + 3 + 5 + 7 = 17`.
- `n = 1`: reverse is `1`, range `[1, 1]`, and `1` is not prime, so `0`.
- `n = 1000`: reverses to `1`; the sieve limit must include `1000` itself.
- Trailing zeros in `n`: string reversal drops them, matching integer reversal.