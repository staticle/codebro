Given `n` up to `10^9`, return the largest integer no greater than `n` whose decimal digits never decrease left to right. Checking candidates downward is the naive trap - up to a billion of them. The digit string itself is the right object: find the first place the digits violate the order and repair the prefix.

## Approach

- Write `n` as a digit array `s`.
- Scan from the left while `s[i-1] <= s[i]`, stopping at the first descent `s[i-1] > s[i]` or at the end.
- If there is no descent, `n` is already monotone; return it.
- Otherwise walk left from `i` while `i > 0` and `s[i-1] > s[i]`: decrement `s[i-1]` and move left. This borrows until the prefix is non-decreasing again.
- Set every digit after the repaired position to `9` and parse the result back to an integer.

```text
s = digits(n)
i = 1
while i < len(s) and s[i-1] <= s[i]: i += 1
if i < len(s):
    while i > 0 and s[i-1] > s[i]:
        s[i-1] -= 1
        i -= 1
    i += 1
    while i < len(s):
        s[i] = 9
        i += 1
return int(s)
```

Before the descent, `s[0..i-1]` is the longest non-decreasing prefix of `n`. Any monotone number at most `n` either matches that prefix or becomes smaller somewhere inside it. The descent at `i` means the prefix cannot be kept: to be monotone, the digit at `i-1` must drop by one, after which every later digit can be maximal, namely `9`. Decrementing can create a fresh descent with the digit before it (`332 → 322`), so the borrow loop repairs leftward until the prefix is non-decreasing. The suffix of `9`s is trivially monotone and as large as possible. The result is at most `n`, and no larger monotone number can exist because it would have to agree with the impossible prefix.

## Complexity

- **Time:** `O(d)` for `d` digits (`d <= 10`) - one right scan, one leftward borrow walk, one suffix fill.
- **Space:** `O(d)` for the digit array.

## Edge cases

- Single-digit `n`, including `0`: no descent, returned unchanged.
- `10 → 9` and `1000 → 999`: a leading `1` can be borrowed to `0`, and parsing the integer drops it.
- `332 → 299`: the borrow propagates through equal digits.
- `120 → 119`: the descent `2 > 0` borrows through the already-equal prefix.
- Already monotone input such as `1234` or `111`: returned as is.
- `n = 10^9`: becomes `999999999`, which still fits in a 32-bit integer.
