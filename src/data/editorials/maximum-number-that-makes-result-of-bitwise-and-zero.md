`n` can be as large as $10^{15}$, so the answer has to come from the binary representation of `n`, not from scanning candidates. The task is to find the largest `x <= n` whose range `[x, n]` ANDs to zero. Checking each `x` by ANDing the whole range is $O(n \log n)$ in the worst case - hopeless at this size - and even a faster per-candidate check leaves $10^{15}$ candidates.

## The key observation

Let $b$ be the index of the highest set bit of `n`, so $2^b \le n < 2^{b+1}$. Every number in $[2^b, n]$ has bit $b$ set, so for any $x \ge 2^b$ the AND of `[x, n]` still has bit $b$ set and cannot be zero. Therefore $x \le 2^b - 1$.

That bound is achievable: with $x = 2^b - 1$, the range contains both $2^b - 1$ (all lower bits one, bit $b$ zero) and $2^b$ (bit $b$ one, lower bits zero), whose AND is zero. Adding more numbers to an AND can only clear bits, so the whole range ANDs to zero. The answer is exactly $2^b - 1$: the mask of all bits below the highest bit of `n`.

## Approach

The reference solution computes the bit length of `n` and returns `(1 << (bit_length - 1)) - 1`. The C++ and Java references do the same with leading-zero-count intrinsics: `63 - clz(n)` for a 64-bit value gives $b$, then shift and subtract one. Both forms are a constant number of machine operations.

```text
b = bit_length(n) - 1        # highest set bit index
return (1 << b) - 1          # all ones below it
```

Equivalently, `(1LL << (63 - __builtin_clzll(n))) - 1` in C++.

Everything above bit $b$ is zero in `n`, and the result has exactly the bits $0..b-1$ set. The upper-bound argument shows no larger `x` can work, and the two-element witness shows this one does, so the value returned is both feasible and maximal.

## Complexity

- **Time:** `O(1)` - bit length or a leading-zero count on a fixed-width integer.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: `b = 0`, answer `0`; the range `[0, 1]` ANDs to zero.
- `n` a power of two, e.g. `n = 8`: answer `7`; the range `[7, 8]` is the witness.
- `n = 2^k - 1` (all ones): the highest bit is $k-1$, so the answer is $2^{k-1} - 1$, e.g. `n = 7` gives `3`.
- `n` up to $10^{15}$ stays below $2^{50}$, so 64-bit arithmetic is required in the typed languages, but there is no overflow.
