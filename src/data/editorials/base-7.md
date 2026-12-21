Return the base-7 representation of an integer as a string, for $-10^7 \le num \le 10^7$. The conversion is repeated division by 7, but two details sink naive attempts: the loop produces no digits for `0` (so `0` must be special-cased to `"0"`), and many languages truncate division toward zero, so dividing a negative number directly yields negative remainders and garbage digits. Handling the sign before converting avoids both problems.

## Approach

Use a recursive helper:

- `0` returns `"0"`.
- A negative number returns `"-"` concatenated with the helper of its negation.
- A positive number collects `num % 7` digits while `num > 0`, dividing `num` by 7 each time, then reverses and joins them.

```text
toBase7(num):
    if num == 0: return "0"
    if num < 0: return "-" + toBase7(-num)
    digits = []
    while num > 0:
        digits.append(num % 7)
        num = num // 7
    return join(reverse(digits))
```

For `num > 0`, the division identity `num = 7 * q + r` with `0 <= r < 7` says that `r` is the least significant base-7 digit and `q` is the number formed by the remaining digits. The loop appends digits from least to most significant and stops when `q` becomes zero, and reversing restores the usual most-significant-first order. The representation is unique, and the leading digit is nonzero because the loop stops before appending a zero quotient. For negatives, `-num > 0` and the sign is reattached once, so the magnitude's digits are correct. The recursion terminates because `-num < num` for `num < 0` and `num // 7 < num` for `num > 0`.

## Complexity

- **Time:** $O(\log_7 |num|)$ - one division per digit, at most nine digits for $10^7$.
- **Space:** $O(\log_7 |num|)$ - the digit list plus the recursion depth for the sign.

## Edge cases

- `0`: returns `"0"` instead of the empty string the loop would produce.
- `-7`: the sign is stripped, `7` becomes `"10"`, and the result is `"-10"`.
- `-1`: returns `"-1"`.
- Exact powers of 7: a leading `1` followed by zeros, e.g. `49` gives `"100"`.
- The largest magnitudes: nine digits, still well within the loop.
