Even-indexed elements must be prime and odd-indexed ones must not be, with only `+1` operations available. Positions are independent - increments at one index never affect another - so the answer is the sum of per-position costs, and the problem reduces to two questions per element: the smallest prime at least `x`, and the smallest non-prime at least `x`.

## The key observation

For an even index, the cost is `next_prime(x) - x`, found by binary search into a list of primes. For an odd index, a non-prime `x` costs 0; a prime `x > 2` costs 1, because `x + 1` is even and greater than 2, hence composite. The exception is `x = 2`: the next value 3 is prime, so reaching a non-prime takes 2 operations (2 to 4). A sieve up to `2 * 10^5` covers every value the search can need - the next prime after `10^5` is `100003`.

## Approach

Precompute a sieve of Eratosthenes and the sorted list of primes up to `200000` once at module level. Then walk the array: even indices binary-search the first prime `>= x` and add the difference; odd indices add 0, 1, or 2 by the rule above.

```text
# precompute once
is_prime = sieve up to 200000
primes = sorted list of primes in [2, 200000]

ans = 0
for i, x in enumerate(nums):
    if i is even:
        p = first element of primes that is >= x    # bisect_left
        ans += p - x
    else:
        if is_prime[x]:
            ans += 2 if x == 2 else 1
return ans
```

Operations only increase values, so raising an even-indexed element to the smallest prime at least `x` is both legal and cheapest; any larger prime costs more. For odd indices the case analysis is exhaustive: non-prime needs nothing, a prime above 2 needs one step to an even composite, and 2 needs the special two-step path. Walk through `[1, 2, 3, 4]`: index 0 raises 1 to 2 (cost 1), index 1 raises prime 2 to 4 (cost 2), indices 2 and 3 already fit, totaling 3. In `[5, 6, 7, 8]` every position already fits, costing 0; in `[4, 4]`, index 0 raises 4 to 5 (cost 1) and index 1 is already non-prime.

## Complexity

- **Time:** sieve `O(M log log M)` once with `M = 2 * 10^5`; the pass is `O(n log |primes|)` with binary search.
- **Space:** `O(M)` for the sieve and prime list.

## Edge cases

- `x = 1` at an even index: 1 is not prime; the target is 2, cost 1.
- `x = 2` at an odd index costs 2; at an even index it is already prime, cost 0.
- Primes near `10^5` still find their successor within the sieve range.
- Arrays that already alternate correctly cost 0.
- `4` at an even index costs 1 (to 5); `4` at an odd index costs 0.
