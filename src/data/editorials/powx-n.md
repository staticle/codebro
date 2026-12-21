Implement $x^n$ for floating-point `x` and integer `n`, including negative exponents. The constraint that matters is the exponent range: `n` can be as large as $2^{31}-1$ in magnitude, so multiplying `x` by itself `|n|` times is up to two billion multiplications - far too slow. The naive trap is also a correctness trap on the negative side: negating `n = -2^{31}` overflows a 32-bit integer, so `-n` must be computed in a wider type.

## Approach

Use binary exponentiation. Write `n` in binary; then $x^n$ is the product of $x^{2^k}$ over the bits `k` that are set, because $n = \sum 2^k$ and $x^{a+b} = x^a x^b$.

- Start `ans = 1` and `a = x`.
- While `n > 0`: if the lowest bit is set, `ans *= a`; then `a *= a` and shift `n` right by one.
- For a negative exponent, compute the positive power and take its reciprocal: $x^{-k} = 1/x^k$. The Java reference casts to `long` before negating so that $-2^{31}$ is representable.

```text
qpow(a, n):              # n >= 0
    ans = 1
    while n > 0:
        if n & 1: ans *= a
        a *= a
        n >>= 1
    return ans

return qpow(x, n) if n >= 0 else 1 / qpow(x, -n)
```

For the non-negative case the loop invariant is `ans * a^n = x^N` for the original exponent `N`. It holds initially (`1 * x^N`). If `n` is odd, multiplying `ans` by `a` and decrementing `n` preserves it; then squaring `a` and halving `n` preserves it again because $a^{2k} = (a^2)^k$. When `n` reaches 0 the invariant reads `ans = x^N`. The negative case is exactly the identity $x^{-k} = 1/x^k$, so the same procedure decides it.

## Complexity

- **Time:** $O(\log |n|)$ multiplications - at most 31 squarings and 31 multiplications.
- **Space:** $O(1)$; the loop is iterative.

## Edge cases

- `n = 0`: `qpow` returns 1; the constraints exclude `x = 0` here.
- `n = -2^{31}`: the minimum int; negation must not overflow (the Java reference negates a `long`).
- `x = 1` or `x = -1`: the loop still squares harmless values.
- Negative `x`: the sign comes out right because an odd exponent leaves one unpaired factor.
- The constraint keeps $x^n$ between $-10^4$ and $10^4$, so there is no overflow concern.
