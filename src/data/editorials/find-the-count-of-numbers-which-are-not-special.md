Count numbers in $[l,r]$ that are not special, where a special number has exactly two proper divisors. The range can hold $10^9$ numbers, so testing each one by factoring is far too slow; the structure of the divisor count has to be used instead.

## The key observation

The number of proper divisors of $x$ is $d(x) - 1$, so $x$ is special iff $d(x) = 3$. If $x = \prod p_i^{e_i}$ then $d(x) = \prod (e_i + 1)$, and a product equal to 3 forces a single prime with exponent 2. Hence the special numbers are exactly the prime squares $p^2$, and $p^2 \in [l,r]$ iff $\lceil\sqrt{l}\rceil \le p \le \lfloor\sqrt{r}\rfloor$. Since $r \le 10^9$, only primes up to $31623$ can ever matter.

## Approach

Sieve primes up to 31623 once, count the primes in the square-root interval, and subtract that count from the interval size $r - l + 1$.

```text
limit = 31623
isPrime = sieve(limit)        # isPrime[0] = isPrime[1] = false
lo = ceil(sqrt(l))
hi = floor(sqrt(r))
special = 0
for p from lo to hi:
    if isPrime[p]:
        special += 1
return (r - l + 1) - special
```

The characterization is exact: $x$ is special iff $x = p^2$ for a prime $p$, and such an $x$ lies in $[l,r]$ iff its root lies between the two integer square roots. The sieve marks exactly the primes in the relevant range, so the counted squares are exactly the special numbers and the complement is the requested count. Integer square roots (e.g. `isqrt`) are preferable to floating point at the boundaries.

## Complexity

- **Time:** $O(\sqrt r \log\log\sqrt r)$ for the sieve, then $O(\sqrt r)$ for the count.
- **Space:** $O(\sqrt r)$ for the sieve.

## Edge cases

- `l = 1` - 1 is not prime, so 1 is not special.
- `l = r = 4` - 4 = 2² is special, answer 0.
- A range containing no prime square - every number is non-special.
- `l` a perfect square - `ceil(sqrt(l))` keeps $p^2 \ge l$.
- `r = 10^9` - `floor(sqrt(r)) = 31622`, which is inside the sieve.
