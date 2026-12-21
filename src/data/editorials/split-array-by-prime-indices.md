You are given an integer array `nums` and must split it by index: elements at prime indices go into array `A`, everything else into `B`, and you return `|sum(A) - sum(B)|`. Indices run from `0`, with `nums` up to `10^5` elements and values up to `10^9` in absolute magnitude. The traps are small but real: index `0` and index `1` are not prime, values may be negative, and building two separate arrays is unnecessary work.

## The key observation

`|sum(A) - sum(B)|` is the absolute value of a signed sum: add each element with a `+` sign if its index is prime and a `-` sign otherwise, then take `abs`. One pass suffices, and the only nontrivial input is the primality of each index. Since every index is below `10^5 + 10`, a single sieve answers all of them up front in `O(M log log M)`.

## Approach

- Sieve primes once up to a bound just past the maximum index, marking `0` and `1` as non-prime.
- Iterate over `(i, x)` pairs from the array and accumulate `x` when `primes[i]` is true, `-x` otherwise.
- Return the absolute value of that accumulation.

```text
primes = sieve(10^5 + 10)          # primes[0] = primes[1] = false

total = 0
for (i, x) in enumerate(nums):
    total += primes[i] ? x : -x
return abs(total)
```

The invariant is that the accumulator equals `sum(A) - sum(B)` up to the sign convention: each prime-indexed element contributes `+x` (an `A` member) and each other element `-x` (a `B` member). Since `|sum(A) - sum(B)| = |-sum(A) + sum(B)|`, the absolute value at the end erases any sign convention, so the order of the two groups is irrelevant. Negative values need no special handling because they simply flow through the signed sum.

## Complexity

- **Time:** `O(M log log M + n)` where `M = 10^5 + 10` is the sieve bound and `n` the array length - the sieve dominates and runs once.
- **Space:** `O(M)` for the sieve table.

## Edge cases

- `n = 1`: the only index `0` is not prime, so the answer is `|nums[0]|`.
- `n = 2`: indices `0` and `1` are both non-prime, so array `A` is empty and the answer is `|nums[0] + nums[1]|`.
- All elements negative: signs flip uniformly but the absolute value is unaffected.
- Mixed signs: the signed sum handles cancellation naturally; no max-sum machinery is needed.
- Sums fit in 64-bit arithmetic: `10^5` values of magnitude `10^9` total at most `10^14`.