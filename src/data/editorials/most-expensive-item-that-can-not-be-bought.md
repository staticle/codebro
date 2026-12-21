Alice has unlimited coins of two distinct prime denominations and wants the most expensive price she cannot pay exactly. This is the classic Frobenius coin problem: the largest non-representable amount. The constraints (the product is below `10^5`) would even allow a sieve-style DP, but the closed form is exact and `O(1)` - the trap is running a DP up to a guessed bound without a proof that everything beyond it is payable.

## The key observation

Because the two denominations are distinct primes, they are coprime. For coprime `a` and `b`, the largest amount not expressible as `ax + by` with `x, y >= 0` is `ab - a - b`.

## Approach

Return the formula directly. The two halves of the theorem - that this amount is impossible and that every larger one is possible - explain why it is exactly this.

```text
return primeOne * primeTwo - primeOne - primeTwo
```

First, `ab - a - b` is not representable: if `ab - a - b = ax + by` with `x, y >= 0`, then `a(b - 1 - x) = b(y + 1)`. Since `gcd(a,b) = 1`, `a` divides `y + 1`. But `y + 1 = a(b - 1 - x)/b <= a(b - 1)/b < a` and `y + 1 >= 1`, a contradiction.

Second, every `N > ab - a - b` is representable. Among `N, N - b, ..., N - (a-1)b` one is divisible by `a`, since the residues modulo `a` are all distinct; say `N - kb = at` with `0 <= k <= a-1`. Then `t = (N - kb)/a >= (N - (a-1)b)/a >= ((ab - a - b + 1) - (a-1)b)/a = (1 - a)/a > -1`, so `t >= 0` and `N = at + kb`.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `primeOne = 2, primeTwo = 5`: answer 3; only 1 and 3 cannot be paid.
- `primeOne = 5, primeTwo = 7`: answer 23.
- Order does not matter - the formula is symmetric.
- The result is always positive for distinct primes (`ab - a - b >= 2*3 - 2 - 3 = 1`), so there is no `-1` case.
- Given the product bound, the answer fits comfortably in 32 bits.
