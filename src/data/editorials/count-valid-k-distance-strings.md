Count length-`n` strings over 26 lowercase letters with `s[i] != s[i + k]` for every `0 <= i < n - k`, modulo `10^9 + 7`. A straightforward DP over positions and the previous `k` letters is the naive route, but the constraints decompose so cleanly that a closed form exists.

## The key observation

The pairs `(i, i + k)` split the positions into `k` independent chains by index modulo `k`: `r, r + k, r + 2k, ...`. Inside one chain, each character only has to differ from its immediate predecessor. The first `k` positions - one per chain - are unconstrained, giving `26` choices each. Every later position `i >= k` has exactly one forbidden letter, `s[i - k]`, leaving `25` choices. The chains are independent, so the counts multiply.

## Approach

Compute `26^k * 25^(n-k) mod (10^9 + 7)` with binary exponentiation.

```text
MOD = 1_000_000_007

pow(x, e):
    res = 1
    while e > 0:
        if e is odd: res = res * x % MOD
        x = x * x % MOD
        e = e // 2
    return res

return pow(26, k) * pow(25, n - k) % MOD
```

The invariant is that building the string left to right, each position `i < k` starts a chain and has 26 free letters, while each position `i >= k` continues a chain and has exactly 25 letters different from its single chain predecessor. Every valid string arises from exactly one such sequence of choices and vice versa, so the product counts them exactly. Since `k < n`, the second exponent is at least one, and exponentiation by squaring keeps the work logarithmic.

## Complexity

- **Time:** `O(log n)` - two modular exponentiations.
- **Space:** `O(1)`.

## Edge cases

- `k = 1`: every adjacent pair differs, `26 * 25^(n-1)`.
- `k = n - 1`: only positions `0` and `n - 1` interact, `26^(n-1) * 25`.
- `n = 2, k = 1`: `26 * 25 = 650`.
- Large exponents: take the modulus at every multiplication.
- In languages with 64-bit integers the product of two residues fits comfortably; fixed-width 32-bit multiplication would overflow.
