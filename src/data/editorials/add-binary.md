Two binary strings, up to 10^4 characters each, must be added and the sum returned in binary. The length bound is the constraint that matters: converting to integers overflows in most languages (and in Python the conversion is `O(n^2)` for huge inputs anyway), so the addition has to be done digit by digit, exactly like column addition on paper. The naive traps are forgetting the final carry - `"1" + "1"` is `"10"`, one digit longer than either input - and indexing the strings from the left, which produces the digits in the wrong order.

## Approach

Use two pointers from the right ends plus a carry:

- `i` and `j` start at the last character of `a` and `b`.
- `carry` holds the incoming carry (0, 1, or 2 after adding the two bits).
- While either pointer is in bounds or `carry` is non-zero: add the bit at `i` (or 0 if exhausted), the bit at `j` (or 0), and `carry`. The new output bit is the total modulo 2, and the new carry is the total divided by 2 (`divmod` does both).
- Append the bit and move both pointers left.
- The appended bits are least-significant first, so reverse and join at the end.

```text
ans = []
i = len(a) - 1
j = len(b) - 1
carry = 0

while i >= 0 or j >= 0 or carry != 0:
    total = carry
    if i >= 0: total += int(a[i])
    if j >= 0: total += int(b[j])
    carry = total // 2
    ans.append(total % 2)
    i -= 1
    j -= 1

return reverse(ans) joined into a string
```

Treating a missing digit as `0` is what lets the loop handle strings of different lengths; the `carry` condition is what handles the overflow digit after both are exhausted.

Invariant at the top of each iteration: the bits already appended are the low-order bits of the sum, and `carry` is the carry into the current column. Adding the three bits gives a column value in `0..3`; its parity is the output bit and its quotient by two is the carry out, so the invariant is restored. When the loop ends, no column or carry remains, so the reversed buffer is exactly the binary representation of `a + b`, without leading zeros (the most significant appended bit is only `1` when there was a final carry or a leading `1`).

## Complexity

- **Time:** `O(max(m, n))` - one iteration per column, each constant work, plus the reversal.
- **Space:** `O(max(m, n))` for the output buffer.

## Edge cases

- `"0" + "0"`: returns `"0"`.
- `"1" + "1"`: returns `"10"` - the final carry creates the extra digit.
- `"11" + "1"`: returns `"100"`.
- Very different lengths: the shorter string contributes zeros once exhausted.
- `"1010" + "1011"`: returns `"10101"`.
- Long inputs: the digit-by-digit loop avoids any integer conversion.
