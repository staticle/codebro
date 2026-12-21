The Hamming distance between two integers is the number of bit positions where their binary representations differ. With `x, y <= 2^31 - 1`, only the low 31 bits can ever be set.

The naive trap is to convert both numbers to binary strings, pad them to a common length and zip-compare. That works, but it allocates, and it quietly depends on padding: `"1"` and `"100"` have different lengths, and comparing them without left-padding compares the wrong positions. Another slow variant tests each of 32 bit positions with shifts and masks.

## The key observation

XOR is bitwise inequality: `x ^ y` has a `1` exactly at the positions where `x` and `y` differ, and `0` everywhere else. The Hamming distance is therefore the population count - the number of set bits - of `x ^ y`. The reference solution is literally that one expression: `(x ^ y).bit_count()` in Python, `Integer.bitCount(x ^ y)` in Java.

Where the popcount builtin is unavailable, the classic loop is `z &= z - 1`, which clears the lowest set bit; the number of iterations equals the number of set bits.

## Approach

- Compute `z = x ^ y`.
- Return the number of set bits in `z` (the builtin popcount in the reference; a `z & (z - 1)` loop is the portable equivalent).

```text
z = x XOR y
count = 0
while z != 0:
    z = z AND (z - 1)
    count += 1
return count
```

Subtracting 1 from `z` flips the lowest set bit to `0` and every bit below it from `0` to `1`; ANDing with the original clears that lowest set bit and leaves everything above it unchanged. Each iteration removes exactly one set bit.

For every bit position, XOR yields `1` if and only if the two input bits differ, so `z` is precisely the indicator of the differing positions. Counting its set bits - by builtin or by repeatedly clearing the lowest one - counts exactly those positions, which is the definition of Hamming distance.

## Complexity

- **Time:** `O(1)` - at most 31 loop iterations (or one popcount instruction); a fixed-width integer makes the builtin constant time.
- **Space:** `O(1)` - a single integer.

## Edge cases

- `x == y`: `x ^ y = 0`, popcount `0`.
- One operand `0`: the answer is the popcount of the other.
- `x = 0, y = 2^31 - 1`: `31` differing bits, the maximum under the constraints.
- No negative inputs, so there is no sign-extension subtlety in the XOR.
