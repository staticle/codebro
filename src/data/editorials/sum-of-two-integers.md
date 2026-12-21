Add two integers without using `+` or `-`, with `a` and `b` between -1000 and 1000. The naive traps are reaching for a built-in sum or looping "increment one operand by 1 the other operand times", which is $O(|b|)$ and essentially smuggles in addition (or subtraction for negative steps). The constraint that makes bit tricks natural is that fixed-width two's-complement arithmetic already defines addition bit by bit, including for negative values.

## The key observation

Ignore carries for a moment: `a ^ b` is the sum of `a` and `b` without carrying. The bits that must carry are exactly the positions where both are 1, and each carry moves one position left: `(a & b) << 1`. Adding the carry back is the same problem again, so repeat with the new pair until no carry remains. Each iteration shifts carries left, so on a `w`-bit type it stops after at most `w` rounds.

## Approach

- While `b != 0`: `carry = (a & b) << 1`; `a = a ^ b`; `b = carry`.
- Return `a`.

The reference variants differ only in how they handle fixed width and sign:

- C++ casts the carry to `unsigned int` before shifting, so the left shift cannot overflow the signed type; `a` keeps its two's-complement value and the loop terminates.
- JavaScript's bitwise operators already operate on 32-bit signed integers, so the same loop returns the signed result.
- Python has arbitrary-precision integers and no fixed width, so the solution masks both operands to 32 bits (`0xFFFFFFFF`), masks the carry each round, and converts the unsigned result back to signed: `a` if `a < 0x80000000`, else `~(a ^ 0xFFFFFFFF)`.

```text
a = a & 0xFFFFFFFF
b = b & 0xFFFFFFFF
while b != 0:
    carry = ((a & b) << 1) & 0xFFFFFFFF
    a = a ^ b
    b = carry
return a if a < 0x80000000 else ~(a ^ 0xFFFFFFFF)
```

The C++ and JavaScript versions skip the masks because their integers are already 32-bit; the loop body is identical.

The invariant `a + b` (as a mathematical integer, reading the bit patterns as two's complement) is preserved by each step, because `(a ^ b) + 2 * (a & b) = a + b` - the XOR is the carry-free sum and the shifted AND is exactly the sum of the carries. When `b` reaches 0, `a` is the answer. Termination holds because the carry is shifted left each round; in a `w`-bit representation it becomes 0 after at most `w` rounds. The final sign conversion in Python reinterprets the 32-bit pattern as a signed integer, matching the two's-complement result of the other languages.

## Complexity

- **Time:** `O(1)` - at most 32 iterations for 32-bit integers, each constant work.
- **Space:** `O(1)`.

## Edge cases

- `a = 0` or `b = 0`: the loop is skipped and the other operand is returned.
- Negative operands: two's-complement patterns make the same loop work, e.g. `-1 + 1 = 0` and `-2 + -3 = -5`.
- Opposite signs: the carry chain can be long, e.g. `1 + -1` propagates across the whole word, but still terminates.
- Results crossing the sign bit: masking in Python or an unsigned carry in C++ avoids sign-extension surprises.
- A carry beyond bit 31: discarded, exactly as in machine addition; the constraints keep the true result in range.
