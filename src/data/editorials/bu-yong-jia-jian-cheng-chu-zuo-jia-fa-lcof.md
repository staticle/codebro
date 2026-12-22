Add two integers without using `+`, `-`, `*` or `/`. Both operands may be negative or zero, and the result fits in a signed 32-bit integer. The naive trap is simulating addition with a counter - it needs `+` anyway and takes `O(|b|)` steps. Bitwise arithmetic finishes in at most 32 carry-propagation rounds.

## The key observation

XOR adds without carries: `a ^ b` has the correct bit wherever at most one operand has a 1. AND finds positions where both have a 1: `(a & b) << 1` is the carry vector. Adding the carry back and repeating resolves it, and each round moves carries one bit left, so after at most 32 rounds the carry is 0.

## Approach

```text
while b != 0:
    carry = (a & b) << 1
    a = a ^ b
    b = carry
return a
```

On fixed-width two's-complement integers (Java, C++, Go, ...) this works for negative values directly, because the machine's `int` already wraps at 32 bits. Python integers are unbounded and never wrap, so the reference masks both inputs to 32 bits, keeps every intermediate masked, and finally reinterprets the unsigned result as signed:

- `a & 0xFFFFFFFF` forces the two's-complement bit pattern into `0..2^32-1`.
- Each carry is masked, so bit 32 is discarded exactly like a 32-bit register.
- If the top bit is set (`a >= 0x80000000`), the true value is `a - 2^32`; the expression `~(a ^ 0xFFFFFFFF)` computes that without subtraction.

```text
a = a & 0xFFFFFFFF
b = b & 0xFFFFFFFF
while b != 0:
    carry = ((a & b) << 1) & 0xFFFFFFFF
    a = a ^ b
    b = carry
return a if a < 0x80000000 else ~(a ^ 0xFFFFFFFF)
```

For any `a`, `b`: `a + b = (a ^ b) + 2 * (a & b)` bitwise. Each iteration replaces `(a, b)` with `(a ^ b, (a & b) << 1)`, preserving the sum modulo `2^32`; the shift moves every carry at least one bit higher, so `b` eventually reaches 0, leaving `a` congruent to the true sum. Interpreting the congruence class in two's complement gives the exact result, which the problem guarantees fits in 32 bits.

## Complexity

- **Time:** `O(1)` - at most 32 iterations.
- **Space:** `O(1)`.

## Edge cases

- Zero operands: the loop never runs and the other operand is returned.
- Both negative (-1 + -1 = -2): carries propagate through the sign bits.
- Mixed signs: two's-complement addition is uniform, no special casing.
- Result exactly INT_MIN: the top bit is set, so the sign reinterpretation is required.
- JavaScript bitwise operators are already 32-bit signed; Python needs the masks shown above.
