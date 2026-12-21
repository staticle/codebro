Compute the GCD of the sum of the smallest `n` positive odd numbers and the sum of the smallest `n` positive even numbers, where `n` can be as large as `10^3`. The naive approach - actually summing the two arithmetic series and running Euclid's algorithm - works fine in a bignum language but misses that the answer is `n` itself; the interesting content of the problem is the two-line identity that makes the whole computation collapse.

## The key observation

Both sums have closed forms. The first `n` odd numbers sum to `n^2`, and the first `n` even numbers sum to `2(1 + 2 + ... + n) = n(n + 1)`. So the answer is `gcd(n^2, n(n + 1))`.

## Approach

- Factor out `n`: `gcd(n^2, n(n + 1)) = n * gcd(n, n + 1)`.
- Consecutive integers are coprime: any common divisor of `n` and `n + 1` divides their difference, which is `1`. So `gcd(n, n + 1) = 1`.
- Return `n` directly - no summation, no Euclid loop, no big integers.

```text
sumOdd  = n^2
sumEven = n * (n + 1)
gcd(sumOdd, sumEven) = n * gcd(n, n + 1) = n * 1 = n
return n
```

The invariant that makes this exact, stated without factoring: every common divisor `d` of the two sums divides their difference `sumEven - sumOdd = n(n + 1) - n^2 = n`, so the GCD divides `n`; and `n` itself divides both sums, so `n` is the greatest common divisor. This holds for every `n >= 1` and is exactly what the factored computation computes.

## Complexity

- **Time:** `O(1)` - a single return.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: sums are `1` and `2`, GCD is `1`.
- `n = 2`: sums are `4` and `6`, GCD is `2`.
- `n = 1000`: the naive sums reach `10^6` and `10^6 + 1000`; the identity still returns `1000` instantly.
- Any `n` where `n^2` and `n(n+1)` share no factor beyond `n`: guaranteed, since `n` and `n + 1` are coprime.