You are given an integer `n` and must return the hexadecimal form of `n^2` immediately followed by the base-36 form of `n^3`, using uppercase `A`-`Z` for digit values 10-35. Since `1 <= n <= 1000`, the largest intermediates are `n^2 = 10^6` and `n^3 = 10^9`, both of which fit comfortably in a signed 32-bit integer. The trap is language support: `hex()` is lowercase and prefixed with `0x` in most languages, and almost none ship a base-36 formatter at all, so leaning on built-ins produces the wrong case, stray prefixes, or simply no answer in half the languages. One small digit loop handles both bases identically.

## The key observation

Both conversions are the same operation with a different radix: repeatedly read `x % base` as the next least-significant digit and divide `x` by `base`. Digits `0`-`9` print as themselves and values `10`-`35` print as `'A' + (digit - 10)`, which covers base 16 (up to `F`) and base 36 (up to `Z`) with a single mapping.

## Approach

- Compute the two values `n * n` and `n * n * n`.
- Convert with a helper `f(x, base)`: while `x > 0`, append the mapped digit of `x % base` and set `x //= base`.
- Reverse the collected digits and join them - they were produced least-significant first.
- Return `f(n * n, 16) + f(n * n * n, 36)`.

```text
f(x, base):
    digits = []
    while x > 0:
        v = x % base
        digits.push(v <= 9 ? char('0' + v) : char('A' + v - 10))
        x = x // base
    return reverse(digits).join("")

return f(n * n, 16) + f(n * n * n, 36)
```

The invariant of the conversion loop is that after peeling `k` digits, the remaining `x` equals the original value divided by `base^k`, and the peeled digits are exactly the low-order digits of the original in that base. Reversing therefore yields the canonical representation, with no leading zero because the loop stops as soon as `x` reaches zero. Since `n >= 1`, both inputs are positive and each representation is non-empty. Uppercase is not an accident of the mapping: digits above nine always come out as `'A'` onward, matching the required format, and concatenating the two strings performs exactly the required join.

## Complexity

- **Time:** `O(log n)` - the hex conversion runs about `log16(n^2)` iterations and the base-36 one about `log36(n^3)`; both are effectively constant at this bound.
- **Space:** `O(log n)` for the digit buffers (a few dozen characters at most), plus the constant-size output.

## Edge cases

- `n = 1`: both powers are `1`, giving `"11"`.
- Digits below ten in either base: printed with the digit branch, so base 16 can produce `0`-`9` as well as `A`-`F`.
- Base 36 reaches `Z` only for digit `35`; base 16 never exceeds `F`.
- `n = 36`: `n^2 = 1296` is `"510"` in hex and `n^3 = 46656` is `"1000"` in base 36, so the answer is `"5101000"`.
- `n = 1000`: `n^3 = 10^9` still fits in 32-bit signed arithmetic; widening to 64-bit would only matter if the bound grew.
