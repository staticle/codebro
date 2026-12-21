A `k`-digit number is an Armstrong number when the sum of its digits, each raised to the `k`-th power, equals the number itself. `n` can be as large as `10^8`, so there is no reason to search for other Armstrong numbers: test `n` itself. The traps are using a fixed exponent (the famous 153 example is cubic, but `k` depends on the input) and recomputing `k` while digits are being stripped.

## Approach

- Compute `k` once, from the decimal length of `n` (string length, or a loop counting digits).
- Copy `x = n` and start `s = 0`.
- While `x > 0`: take `d = x mod 10`, add `d^k` to `s`, then `x = x div 10`.
- Return `s == n`.

```text
k = number of decimal digits of n
s = 0
x = n
while x > 0:
    s += (x mod 10) ^ k
    x = x div 10
return s == n
```

Each iteration peels the last digit with `mod 10` and shifts the number with `div 10`, so the loop runs exactly `k` times and visits every decimal digit exactly once. Thus `s` is the sum of the `k`-th powers of the digits, and the final comparison decides the definition exactly. Capturing `k` before the loop is what keeps the exponent stable while `x` shrinks.

## Complexity

- **Time:** `O(log n)` - at most 9 digit iterations.
- **Space:** `O(1)`.

## Edge cases

- `n < 10`: `k = 1` and `d^1 = d`, so every single digit is Armstrong.
- `n = 100`: `k = 3`, `s = 1`, so it is not Armstrong.
- `n = 10^8`: `k = 9`, `s = 1`, so it is not Armstrong.
- The largest possible sum for an 8-digit number is `8 * 9^8 = 344373768`, so 32-bit arithmetic suffices; integer multiplication avoids any floating-point doubt about `pow`.
- `0` is outside the constraints; the loop would leave `s = 0` and return true.
