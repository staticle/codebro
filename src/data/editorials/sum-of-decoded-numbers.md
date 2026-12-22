Each `nums[i]` encodes two numbers: the last digit is a width `w`, `d = floor(v/10)`, `x` is the first `w` digits of `d` and `y` the remaining digits; the element decodes to `x^y`. Sum the decoded values modulo `10^9+7`. Two traps: computing `x^y` by repeated multiplication (`y` can approach `10^9`, so `10^5` elements would need about `10^14` multiplications), and computing it without reducing modulo (the power overflows every fixed-width integer almost immediately). Binary exponentiation with a modular reduction at every step solves both.

## Approach

- For each `v`: `w = v % 10`, `d = v / 10` (64-bit arithmetic - `v` can reach `10^15`).
- Extract the decimal digits of `d` into a string.
- `x = int(s[0..w-1])`, `y = int(s[w..])` - both are guaranteed non-empty with no leading zeros.
- Compute `x^y mod M` by square-and-multiply.
- Add it to the answer modulo `M`.

```text
M = 1_000_000_007
ans = 0
for v in nums:
    w = v % 10
    d = v / 10
    s = decimal digits of d
    x = integer from s[0..w-1]
    y = integer from s[w..]
    ans = (ans + pow_mod(x, y, M)) % M
return ans

pow_mod(x, y, M):
    res = 1; x = x % M
    while y > 0:
        if y is odd: res = res * x % M
        x = x * x % M
        y = y / 2
    return res
```

The decoding transcribes the definition exactly: splitting the digit string after `w` characters is the same as taking the first `w` digits and all remaining ones. For the power, the loop invariant is `res * x^y ≡ x_0^{y_0} (mod M)` for the original `x_0, y_0`: squaring `x` doubles its exponent, halving `y` drops the low bit, and multiplying `res` when that bit is set accounts for it. When `y` reaches 0, `res` is the answer modulo `M`. Each element is reduced before being added, so the running sum stays below `2M` and 64-bit arithmetic suffices.

## Complexity

- **Time:** `O(n log Y)` with `Y = max y` (at most 30 bits), plus `O(digits)` per element to decode.
- **Space:** `O(1)` beyond the input and a small digit buffer.

## Edge cases

- `y` is a single digit: the split `s[w..]` has one character.
- `y = 1`: the power is just `x`.
- `w = 1` with a two-digit `d`: `x` is the first digit, `y` the second.
- `[2301]`: `x = 2`, `y = 30`, `2^30 = 1073741824`, which reduces to `73741817`.
- `v` near `10^15`: `d` has up to 14 digits and needs 64-bit storage.
- The modulus is applied per element; the returned value is the reduced sum, never the raw one.
