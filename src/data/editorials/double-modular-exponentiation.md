`variables[i] = [a, b, c, m]` describes an index `i` that is good when `((a^b % 10)^c) % m == target`. With `b` and `c` up to `10^3`, `a^b` has up to 3000 digits, so naive evaluation is hopeless: BigInt arithmetic would be needlessly slow, and a fixed-width integer overflows immediately. The exponent is the only large part, so reduce it away with modular exponentiation: compute `a^b mod 10`, then raise that single digit to `c` modulo `m`.

## Approach

Binary exponentiation computes `a^n mod M` in `O(log n)` multiplications. Keep `ans = 1` and a base `a`. While `n > 0`, multiply `ans` by the base when the low bit of `n` is set, square the base, and shift `n` right. Every product is reduced modulo `M` immediately, so operands stay below `M` and nothing overflows.

Each index needs two calls: `qpow(a, b, 10)` extracts the last digit of `a^b`, then `qpow(digit, c, m)` finishes the formula. Compare with `target` and append the index.

```text
qpow(a, n, M):
    ans = 1
    while n > 0:
        if n is odd:
            ans = ans * a mod M
        a = a * a mod M
        n = n >> 1
    return ans

result = []
for i, (a, b, c, m) in variables:
    if qpow(qpow(a, b, 10), c, m) == target:
        result.append(i)
return result
```

The loop invariant is that after `t` iterations, with original exponent `N`, `ans * a^n ≡ A^N (mod M)` where `a` holds `A^(2^t)` and `n = N >> t`. Initially it holds for `t = 0`. An odd `n` means the current power is part of the exponent, so `ans` absorbs it; squaring `a` and halving `n` restores the invariant. When `n = 0`, `ans ≡ A^N`. The first call therefore returns `a^b % 10`, and feeding that as the base of the second returns exactly `((a^b % 10)^c) % m`.

## Complexity

- **Time:** `O(len * (log b + log c))` - at most ten squarings per call given the constraints.
- **Space:** `O(1)` besides the output.

## Edge cases

- `m = 1`: every residue is 0, so the index is good only when `target = 0`.
- `target` can exceed every possible residue (it ranges up to 103 while `m` may be small) - such indices never match.
- `a` ending in 0: the first call returns 0, and the second returns 0.
- `b = 1` or `c = 1`: a call collapses to a single reduction; the loop still runs once, so it is handled.
- JavaScript numbers would already be exact here (residues below 1000), but the reference uses BigInt to make the multiplication overflow-proof by construction; C++ uses `long long`.
- No good index: return the empty array.
