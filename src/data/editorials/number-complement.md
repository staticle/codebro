Flip every bit of `num`'s binary representation, ignoring leading zeros. The subtlety is exactly that: the complement is defined on the representation without leading zeros, so a fixed-width flip - 32-bit `~`, or a mask of 32 ones - is wrong. For `num = 5` (`101`) it would produce `0xFFFFFFFA` instead of `2` (`010`). The naive traps are using `~num` in a language where integers are signed, and hardcoding a width of 32.

## Approach

Build a mask with one bit for each significant bit of `num`, then XOR.

- `num.bit_length()` is the position of the highest set bit, i.e. the width of the representation.
- `(1 << width) - 1` is that many ones: for 5, `101` has width 3 and the mask is `111`.
- `num ^ mask` flips exactly those bits. For example, 10 is `1010`, the mask is `1111`, and `1010 XOR 1111 = 0101 = 5`.

An equivalent loop shifts a mask left until it covers `num`; `bit_length` expresses the same width directly, without a loop.

```text
width = bit_length(num)
mask = (1 << width) - 1
return num ^ mask
```

For every bit below the width the mask has a 1, so XOR flips `num`'s bit - 0 becomes 1 and 1 becomes 0. At the width and above, `num` has zeros by the definition of bit length and the mask has zeros, so those bits stay 0. The result is exactly the flipped representation with no leading ones, which is the integer value of the complement.

## Complexity

- **Time:** `O(1)` - one bit-length query and a couple of arithmetic operations.
- **Space:** `O(1)`.

## Edge cases

- `num = 1` (`1`): mask 1, result 0.
- A power of two such as 8 (`1000`): mask `1111`, result 7 (`0111`).
- All ones such as `2^31 - 1`: result 0.
- `num = 5`: `101` becomes `010` = 2.
- The constraint `num < 2^31` keeps the shift safe in 32-bit contexts.
