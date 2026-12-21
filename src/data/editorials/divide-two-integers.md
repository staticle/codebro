We must compute `dividend / divisor` truncated toward zero without using `*`, `/` or `%`, in a 32-bit signed world. The overflow case is exactly one pair: `-2^31 / -1 = 2^31` is not representable, and the statement says to return `2^31 - 1` there. Two traps: subtracting the divisor one at a time costs up to `2^31` iterations, and negating `-2^31` overflows in any fixed-width integer type - so the reference solution keeps both operands **non-positive** and never negates them.

## Approach

First handle the shortcuts: if the divisor is `1`, return the dividend unchanged; if `dividend == -2^31` and `divisor == -1`, return `2^31 - 1`. The result is negative iff exactly one operand is negative; record that as `sign`.

Then set `a = -|dividend|` and `b = -|divisor|`, so both are `<= 0` and negating the magnitude cannot overflow. Repeatedly find the largest power-of-two multiple of `b` that still fits into `a`: start with `x = b`, `cnt = 1` and double both while `x >= -2^30` and `a <= 2*x`. The bound `x >= -2^30` stops the doubling before `x + x` could overflow the 32-bit range. Subtract `x` from `a` and add `cnt` to the quotient. Finish with the recorded sign.

```text
if divisor == 1: return dividend
if dividend == -2^31 and divisor == -1: return 2^31 - 1
sign = (dividend > 0) == (divisor > 0)
a = -|dividend|
b = -|divisor|
ans = 0
while a <= b:
    x = b
    cnt = 1
    while x >= -2^30 and a <= 2*x:
        x = 2*x
        cnt = 2*cnt
    a -= x
    ans += cnt
return ans if sign else -ans
```

The invariant is that `|a| = |dividend| - ans * |b|` holds after every outer step, with `a <= 0`. The inner loop finds the largest `2^k` with `|b| * 2^k <= |a|`, so subtracting it removes exactly the top bit of the remaining quotient; the loop repeats until `|a| < |b|`, which is the definition of the remainder. Hence `ans = floor(|dividend| / |divisor|)`, and applying the sign is truncation toward zero. Termination is guaranteed because each outer step reduces `|a|` by at least `|b| >= 1`.

## Complexity

- **Time:** at most 31 outer iterations (each clears one bit of the quotient) with at most 31 doublings each: `O(log^2 |dividend|)`, effectively constant for 32-bit inputs.
- **Space:** `O(1)`.

## Edge cases

- `divisor == 1`: returned directly, including for `-2^31`.
- `-2^31 / -1`: the only clamped result, `2^31 - 1`.
- `dividend == 0`: the loop never runs and the answer is `0` regardless of sign.
- `divisor == -2^31`: only `dividend == -2^31` can satisfy `a <= b`; one subtraction yields `1`, correct.
- Mixed signs: the magnitude is computed identically, and the sign is applied at the end.
