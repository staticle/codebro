Given `numerator` and `denominator`, produce the exact decimal expansion as a string, wrapping the repeating part in parentheses, and omitting parentheses entirely when the expansion terminates. Inputs span the full 32-bit signed range and the denominator is never zero. Floating-point division is the naive trap: `4 / 333` is not exact in binary, and no float can tell you where a cycle starts. The reliable route is integer long division, remembering which remainders have already been seen.

## Approach

1. `numerator == 0` returns `"0"` - no sign, no decimal point.
2. The result is negative exactly when the signs differ: `(numerator > 0) xor (denominator > 0)`.
3. Take absolute values in 64-bit arithmetic. This matters: `abs(-2^31)` overflows a 32-bit int.
4. Emit the integer part `a // b`; if the remainder is zero, stop.
5. Otherwise emit `.` and run long division. Before each digit, record the current remainder and the position where its digit will be written.
6. If the new remainder was recorded before, the digits since that position repeat: insert `(` there, append `)` and stop.

```text
if numerator == 0: return "0"
out = []
if (numerator > 0) xor (denominator > 0): out.append("-")
a, b = abs(numerator), abs(denominator)    # 64-bit
out.append(str(a // b))
a = a % b
if a == 0: return join(out)
out.append(".")
seen = {}                                  # remainder -> index in out
while a != 0:
    seen[a] = len(out)
    a = a * 10
    out.append(str(a // b))
    a = a % b
    if a in seen:
        out.insert(seen[a], "(")
        out.append(")")
        break
return join(out)
```

At every step the emitted prefix is the exact decimal expansion so far and `a` is the remainder of the original fraction after that prefix. The next digit depends only on `a`, so once a remainder repeats at position `p`, all digits from `p` onward repeat forever, and the parentheses are exactly right. A terminating expansion reaches `a == 0` and never inserts parentheses. Remainders lie in `[0, b)`, so a repeat occurs within `b` digits; the problem guarantees the answer is shorter than `10^4` characters.

## Complexity

- **Time:** `O(L)` where `L` is the number of fractional digits emitted - each step is constant work apart from the one insertion, and `L < 10^4` by the guarantee.
- **Space:** `O(L)` for the remainder map and the output.

## Edge cases

- `numerator = 0`: `"0"`, even for `0 / -5`.
- `1 / -2`: `"-0.5"` - the sign is emitted before the zero integer part.
- `-2^31 / -1`: the 64-bit absolute values avoid overflow; result `"2147483648"`.
- Terminating fractions such as `1 / 8 = 0.125`: no parentheses.
- Repetition starting immediately: `4 / 333 = "0.(012)"`.
