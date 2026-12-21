Given a positive integer `n` up to `10^6`, decide whether `n` is divisible by the sum of two derived quantities: its digit sum and its digit product. Both quantities come straight from the decimal digits of `n`, and the final test is a single modular check. The naive trap is treating the two conditions separately — the problem asks for divisibility by `sum + product`, not by the sum or the product on its own. A subtler point is that a zero digit drives the product to `0`, silently leaving the digit sum as the only effective divisor; the arithmetic must absorb that without a special case.

## Approach

Peel the digits off `n` with `% 10` and integer division by `10`, accumulating the sum `s` and the product `p` in one loop, then test `n % (s + p) === 0`. The reference does exactly this in a single `while` loop over the digits.

```text
s = 0
p = 1
x = n
while x != 0:
    v = x % 10
    x = x / 10
    s = s + v
    p = p * v
return n % (s + p) == 0
```

The loop body runs once per decimal digit, so when it ends `s` is exactly the digit sum of `n` and `p` is exactly the digit product; the returned expression is literally the problem's condition, with no rearrangement that could drift. Because `n >= 1`, the loop processes at least one digit, so `s >= 1` and `s + p >= 1`: the modulus is never zero and there is no division-by-zero branch to write. A zero digit contributes `0` to `p` and its face value to `s`, which the accumulation handles uniformly. No overflow care is needed here: with `n <= 10^6` the largest digit product is `9^6 = 531441`, far below any integer width in play, and `s + p` is bounded by the same magnitude.

## Complexity

- **Time:** `O(log n)` — one iteration per digit, at most 7 for `n <= 10^6`.
- **Space:** `O(1)` — two accumulators and the loop variable.

## Edge cases

- A zero digit: the product collapses to `0` and divisibility reduces to `n % digitSum === 0`.
- `n = 99`: `s = 18`, `p = 81`, and `99 % 99 === 0`, so the answer is `true`.
- `n = 23`: `s = 5`, `p = 6`, `23 % 11 !== 0`, so the answer is `false`.
- Every single-digit `n`: `s = p = n`, and `n % (2n) === n !== 0`, so all of `1..9` return `false`.
- `n = 10^6`: the product is `0` and the sum is `1`, so `n % 1 === 0` gives `true` at the constraint boundary.
- `n = 1`: `s = 1`, `p = 1`, `1 % 2 !== 0`, so `false`.