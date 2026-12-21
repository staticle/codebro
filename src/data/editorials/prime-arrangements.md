Count the permutations of `1..n` in which every prime number sits at a prime index (1-indexed), modulo `10^9 + 7`. With `n <= 100` the count is astronomically large, so it must be computed combinatorially; the naive trap is trying to enumerate or filter permutations, which is hopeless and also hides the simple structure of the answer.

## The key observation

The positions that are prime indices can only ever hold prime values, and there are exactly as many prime values as prime indices - both counts are the number of primes up to `n`. So the problem splits into two independent assignments: place the `cnt` primes into the `cnt` prime positions (`cnt!` ways) and the remaining `n - cnt` values into the remaining positions (`(n - cnt)!` ways).

## Approach

The reference solution (Java) does three small steps:

- Count the primes up to `n` with a sieve: create a boolean array of size `n + 1` filled with `true`, then for `i` from 2 to `n`, if `primes[i]` is still true, increment `cnt` and mark every multiple `2i, 3i, ...` as composite.
- Compute `f(cnt) * f(n - cnt)`, where `f(k)` is `k!` reduced modulo `10^9 + 7` after every multiplication.
- Return the product cast back to `int`.

```text
cnt = sieve_count(n)

factorial(k):
    ans = 1
    for i in 2..k:
        ans = ans * i mod MOD
    return ans

return factorial(cnt) * factorial(n - cnt) mod MOD
```

Nothing else is needed: the two factorials already encode every valid permutation, because choosing which prime goes to which prime position and which non-prime goes to which non-prime position determines the whole arrangement, and any such choice is valid.

In a valid permutation, the set of values at prime indices is exactly the set of primes - no non-prime may occupy a prime index, and there are `cnt` of each, so all primes are used there. The number of bijections between `cnt` primes and `cnt` prime positions is `cnt!`; the number of bijections between the other `n - cnt` values and the other `n - cnt` positions is `(n - cnt)!`. Distinct pairs of bijections give distinct permutations, so the product counts each valid permutation exactly once. Modular multiplication preserves the residue, so reducing at each step is safe.

## Complexity

- **Time:** `O(n log log n)` for the sieve plus `O(n)` for the two factorials, which is trivial for `n <= 100`.
- **Space:** `O(n)` for the sieve array.

## Edge cases

- `n = 1` - no primes and no prime indices; the single permutation counts, giving `1`.
- `n = 2` - one prime at index 2: `1! * 1! = 1`.
- `n = 3` - primes 2 and 3 at indices 2 and 3: `2! * 1! = 2`.
- `n = 100` - factorials overflow every fixed integer type long before the answer; reduce modulo at each multiplication.
- Indexing - the array's entries 0 and 1 stay "true" but are never counted, since the loop starts at 2.
