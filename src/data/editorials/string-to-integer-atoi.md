This is a small state machine disguised as string parsing. Reading left to right, the input passes through four phases and never returns to an earlier one:

1. **Leading whitespace** - skip spaces. Nothing else is allowed here.
2. **Sign** - at most one `+` or `-`.
3. **Digits** - consume them until something else appears.
4. **Stop** - the first non-digit ends the number; the rest of the string is ignored, even if it contains more digits.

Two details make naive implementations wrong:

- `"0-1"` is `0`, not `-1`: after reading `0`, the `-` is just a non-digit that stops parsing.
- `"  +0 123"` is `0`: the sign applies to the digits that follow immediately.

The sign is not applied to the remainder of the string - it is part of the number being read.

## Approach

Track an index and the sign, then accumulate digits:

```text
result = result * 10 + digit
```

Clamping must happen *during* accumulation, not after, because a 200-character digit string overflows any fixed-width accumulator. Before each step, check whether the next value would exceed the bounds:

- Positive: if `result > (INT_MAX - digit) / 10`, the number is at least `INT_MAX + 1`; saturate at `INT_MAX`.
- Negative: the magnitude bound is `INT_MAX + 1` (since `INT_MIN = -2^31`), so saturate at `INT_MIN` when the magnitude would exceed `2^31`.

Once a saturation is detected you can return immediately: more digits only push the value further out of range, and the sign is already known.

```text
i = 0
while i < n and s[i] == ' ': i += 1
sign = 1
if i < n and (s[i] == '+' or s[i] == '-'):
    sign = -1 if s[i] == '-' else 1
    i += 1
result = 0
while i < n and s[i] is a digit:
    digit = value of s[i]
    if sign == 1 and result > (INT_MAX - digit) / 10:
        return INT_MAX
    if sign == -1 and result > (INT_MAX + 1 - digit) / 10:
        return INT_MIN
    result = result * 10 + digit
    i += 1
return sign * result
```

The scan consumes exactly the prefix the specification describes: whitespace, an optional sign, then the maximal run of digits. The accumulator is the numeric value of that prefix by induction (each step shifts the old value by one decimal place and adds the new digit). The pre-checks guarantee the accumulator never overflows and that a value outside the range is clamped to the correct endpoint. Everything after the first non-digit is ignored, which matches the specification.

## Complexity

- **Time:** `O(n)` - each character is examined at most once.
- **Space:** `O(1)`.

## Edge cases

- `""`, `"   "`, `"+"`, `"-"`: no digits were read, so the answer is `0`.
- `"00012"`: leading zeros contribute nothing; the answer is `12`.
- `"words and 987"`: no digits after the whitespace phase, answer `0`.
- `"-91283472332"`: saturates to `INT_MIN`, not to `-INT_MAX`.
- `"2147483648"`: one past `INT_MAX`, saturates to `INT_MAX`.
- A `'.'` is not a digit here: `"3.14"` parses as `3`.
