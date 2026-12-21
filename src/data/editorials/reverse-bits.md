Reversing 32 bits is not the same as reversing the digits that happen to be written down. The input is a fixed-width word: leading zeros are part of it, and they turn into trailing zeros of the answer. The naive trap is to loop while `n > 0`, which stops early and silently drops those zeros, or to convert to a binary string and reverse it, which loses the width. A second trap is signedness: in JavaScript, `<< 31` can set the sign bit and produce a negative number even though the bit pattern is right.

## Approach

Read the input from the least significant bit and write to the answer from the most significant bit. On iteration `i`, `n & 1` is the next source bit; shifting it left by `31 - i` places it in its mirrored position. Then `n >>= 1` discards it. Doing this exactly 32 times consumes the whole word.

```text
ans = 0
for i in 0..31:
    ans |= (n & 1) << (31 - i)
    n >>= 1
return ans as an unsigned 32-bit value
```

Some implementations stop as soon as `n` becomes zero. That is safe - every remaining source bit is zero and every remaining answer bit is already zero - but it saves work only for small inputs and is not required.

The invariant is that after iteration `i`, original bits `0..i` sit at positions `31..31-i`, and `n` holds the original word shifted right by `i + 1`. Each iteration moves exactly one bit to the mirror of its original index, so after 32 iterations every bit is mirrored.

Bitwise operations are exact on the bit pattern; the only issue is interpretation. In a language with signed 32-bit results, reinterpret the final pattern as unsigned (`ans >>> 0` in JavaScript) rather than letting the sign bit produce a negative number.

## Complexity

- **Time:** `O(32)` = `O(1)` - a fixed number of bit operations, independent of the input.
- **Space:** `O(1)`.

## Edge cases

- `n = 0`: every bit is zero; returns `0`.
- `n` with only a low bit set, such as `1`: returns `2^31`, which needs unsigned interpretation.
- Leading zeros: they become trailing zeros and must not be skipped.
- Many calls (the follow-up): reverse one byte at a time through a 256-entry lookup table and reassemble the four reversed bytes in opposite order - four lookups instead of 32 iterations.
