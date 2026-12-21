A good digit string of length `n` has even digits at even indices and prime digits at odd indices. `n` can be `10^15`, so the naive trap of looping over positions - or worse, enumerating strings - is impossible; everything must come from a closed form plus logarithmic exponentiation. The constraint that matters is that the positions are independent: each one constrains only its own digit.

## The key observation

Even indices (`0, 2, 4, ...`) number `ceil(n/2) = (n+1)/2` and each accepts `{0,2,4,6,8}` - five choices. Odd indices number `floor(n/2) = n/2` and each accepts `{2,3,5,7}` - four choices. By the product rule the answer is `5^ceil(n/2) * 4^floor(n/2)`, all modulo `10^9 + 7`.

## Approach

Use binary exponentiation (the reference's `qpow`) for each power, since the exponents reach `5 * 10^14`.

```text
mod = 10^9 + 7
even_positions = (n + 1) / 2
odd_positions = n / 2
return qpow(5, even_positions) * qpow(4, odd_positions) mod mod

function qpow(x, e):
    result = 1
    while e > 0:
        if e is odd: result = result * x mod mod
        x = x * x mod mod
        e = e / 2
    return result
```

Positions are independent - fixing the digit at one index never restricts another - so the number of strings is the product of the per-position choice counts. `qpow` computes `x^e` by squaring: writing `e` in binary, each set bit contributes the matching square, maintaining the invariant that `result * x^e` equals the original power throughout, modulo `mod`.

## Complexity

- **Time:** `O(log n)` - two exponentiations with at most about 50 iterations each.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: `5^1 * 4^0 = 5` - the strings `"0"`, `"2"`, `"4"`, `"6"`, `"8"`.
- `n = 4`: `5^2 * 4^2 = 400`.
- Leading zeros are allowed (`"0"` is good for `n = 1`), so the even-digit set includes 0.
- `n = 10^15`: the exponents fit in 64-bit integers; a signature taking `int` (Java uses `long n`) needs the wider type.
- `mod` is prime, but no inverses are used, only multiplication.
