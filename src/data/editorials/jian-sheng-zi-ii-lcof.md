The same rope-cutting problem as its easier sibling, but `n` now goes up to 1000, so the optimal product is astronomically large and the answer must be returned modulo `10^9 + 7`. The naive trap is to reuse the `O(n^2)` DP: it overflows every fixed-width integer long before `n = 1000`, and simply taking the DP modulo the prime is wrong because a maximum taken after reduction is not the maximum of the real values. The mod forces a different route: prove the optimal cut shape mathematically, then reduce only the final power.

## Approach

Every segment of length at least 5 should be split further: for `x >= 5`, `3 * (x - 3) >= x` (equality at `x = 4.5`), so replacing `x` by `3 + (x - 3)` never hurts. A segment of length 1 is also never optimal - merge it with a neighbouring 3 into `2 + 2`, since `4 > 3 * 1`. What remains is a product of 2s and 3s, and `3 + 3` beats `2 + 2 + 2` (9 versus 8), so there are at most two 2s. Hence: cut as many 3s as possible, with a special case when the remainder is 1 (replace `3 + 1` by `2 + 2`). The powers are computed with binary exponentiation so the intermediate products stay reduced.

```text
MOD = 1_000_000_007

powmod(a, e):
    r = 1
    while e > 0:
        if e is odd: r = r * a % MOD
        a = a * a % MOD
        e = e // 2
    return r

cuttingRope(n):
    if n < 4: return n - 1            # n = 2 -> 1, n = 3 -> 2
    if n % 3 == 0: return powmod(3, n / 3)
    if n % 3 == 1: return 4 * powmod(3, n / 3 - 1) % MOD
    return 2 * powmod(3, n / 3) % MOD
```

## Correctness

The exchange arguments above show an optimal cut exists using only 2s and 3s, at most two 2s, so its product is one of the three case formulas: remainder 0 gives $3^{n/3}$, remainder 2 gives $2 \cdot 3^{\lfloor n/3 \rfloor}$, remainder 1 gives $4 \cdot 3^{n/3 - 1}$ (the `3 + 1` pair becomes `2 + 2`). `powmod` computes $a^e$ modulo `MOD` by the binary expansion of `e`: each loop multiplies the result by the current power exactly when the corresponding bit of `e` is set, and squares the base for the next bit. Multiplication is associative, so the order of the reductions does not change the residue. For `n < 4` the formulas do not apply and the direct answers are 1 and 2.

## Complexity

- **Time:** `O(log n)` - binary exponentiation, with `O(1)` work per bit.
- **Space:** `O(1)` - a handful of integers.

## Edge cases

- `n = 2` and `n = 3`: the `n < 4` branch returns 1 and 2.
- `n = 4`: remainder 1, returns `4 * 3^0 = 4`.
- `n = 5`: remainder 2, returns `2 * 3 = 6`.
- `n = 10`: remainder 1, returns `4 * 3^2 = 36`.
- Results never wrap in a surprising way: the modulus is applied to a product that is otherwise exact, so the "if the initial result were 1000000008, return 1" rule is just ordinary modular reduction.
- The base is always small (2, 3 or 4), so no overflow occurs even before the first reduction in 64-bit languages.
