Implement `atoi`: skip leading spaces, read an optional sign, consume consecutive digits, ignore the rest of the string, and clamp to the 32-bit signed range. The naive trap is parsing every digit into a wide integer and clamping afterwards - in a language whose only integer is 32-bit, the multiply overflows before the clamp. The reference detects overflow before appending each digit.

## Approach

1. Walk past spaces. If the string ends, return 0.
2. Record the sign from `-` (default positive), then skip a leading `+` or `-`.
3. Accumulate digits. Before appending digit `d`, check whether `res * 10 + d` would exceed `INT_MAX = 2147483647`: with `flag = INT_MAX / 10 = 214748364`, overflow is certain when `res > flag`, or `res == flag` and `d > 7`. Return `INT_MAX` or `INT_MIN` according to the sign.
4. Stop at the first non-digit and return `sign * res`.

```text
i = 0
while i < n and str[i] == ' ': i += 1
if i == n: return 0
sign = -1 if str[i] == '-' else 1
if str[i] in {'+', '-'}: i += 1
res = 0
while i < n and str[i] is a digit:
    d = int(str[i])
    if res > 214748364 or (res == 214748364 and d > 7):
        return INT_MAX if sign > 0 else INT_MIN
    res = res * 10 + d
    i += 1
return sign * res
```

`res` is always the value of the digits consumed so far, and the pre-check guarantees it never exceeds `INT_MAX`. The check is exact: `res * 10 + d > 2147483647` iff `res > 214748364`, or `res == 214748364` and `d > 7`. For negatives the bound is one larger in magnitude, so `"-2147483648"` trips the check on its last digit and returns `INT_MIN` - the correct value - while `"-2147483647"` passes and is returned exactly. Extra characters are never read once the digit loop stops.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)`.

## Edge cases

- `""` or `"   "` → 0.
- `"words and 987"` → 0: the first non-space character is neither sign nor digit.
- `"4193 with words"` → 4193.
- `"+1"` → 1; `"-+12"` → 0 (a sign followed by a non-digit).
- `"  -0012a42"` → -12; leading zeros are harmless.
- `"2147483648"` → `INT_MAX`; `"-91283472332"` → `INT_MIN`.
- `"-2147483648"` → `INT_MIN` exactly, via the overflow branch - a common off-by-one.
- `"3.14"` → 3: the dot ends the digit run.
- Only the first number counts; later digits are ignored.
