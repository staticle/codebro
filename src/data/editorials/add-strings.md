Add two non-negative decimal integers given as strings and return the sum as a string, without converting the inputs to integers or using a big-integer library. The lengths go up to `10^4` digits, which is the constraint that matters: even in JavaScript, where `Number` is a double, anything past 15-16 significant digits silently loses precision, and in fixed-width languages the conversion overflows. The naive trap is `Number(num1) + Number(num2)` (wrong for long inputs) or `num1 + num2` (string concatenation, not addition).

## Approach

Do schoolbook addition from the least significant digit, with two pointers at the ends and a carry:

```text
i = len(num1) - 1; j = len(num2) - 1
ans = []; carry = 0
while i >= 0 or j >= 0 or carry:
    total = carry
    if i >= 0: total += digit(num1[i])
    if j >= 0: total += digit(num2[j])
    ans.append(total % 10)
    carry = total // 10
    i -= 1; j -= 1
return reverse(ans) joined as a string
```

The loop condition is the important detail: it keeps going while either string has digits *or* a carry remains, so a final carry is emitted instead of dropped (`"99" + "1" = "100"`). Digits are accumulated as numbers, appended least-significant first, then reversed once at the end.

The invariant is that after `t` iterations, the appended digits are the low `t` digits of the true sum and `carry` is the amount carried into position `t`. Each iteration adds the two digits at that position plus the carry - exactly the definition of base-10 addition - and the next carry is the quotient by 10. Since `carry` is at most 1 and the total is at most 19, the arithmetic fits in any integer type. When both pointers run out and the carry is 0, the emitted digits are the complete sum.

## Complexity

- **Time:** `O(max(len(num1), len(num2)))` - one step per output digit.
- **Space:** `O(max(len(num1), len(num2)))` for the output (the digit buffer is the result itself).

## Edge cases

- `"0" + "0"`: one digit, carry 0, returns `"0"`.
- Different lengths, `"456" + "77"`: the shorter string is exhausted first and treated as 0.
- Final carry, `"99" + "1"`: returns `"100"`.
- Long chains of nines: no intermediate value exceeds 19, so no overflow.
- Very long inputs (`10^4` digits): linear and exact.
