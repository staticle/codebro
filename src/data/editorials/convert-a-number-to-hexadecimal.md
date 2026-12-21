Return the lowercase hexadecimal representation of a 32-bit signed integer, using two's complement for negatives, with no leading zeros and no built-in conversion. The naive trap is handling the sign separately and prefixing a minus sign; for negative inputs the expected output is the eight-digit two's complement pattern - `-1` is `ffffffff`. Once the number is viewed as 32 bits, the sign stops mattering.

## Approach

1. If `num == 0`, return `"0"`.
2. From the most significant nibble (bits 31-28) down to bits 3-0, extract `(num >> (4 * i)) & 0xF`.
3. Append the matching character once a nonzero nibble has been seen - this drops leading zeros.
4. Join the characters.

```text
if num == 0: return "0"
chars = "0123456789abcdef"
out = ""
for i from 7 down to 0:
    nibble = (num >> (4 * i)) & 0xF
    if out is not empty or nibble != 0:
        out += chars[nibble]
return out
```

A 32-bit integer is exactly 8 nibbles. In two's complement, the bits of a negative number are those of its congruent value modulo `2^32`, and masking each shifted nibble with `0xF` recovers exactly those bits - in Python the arithmetic shift keeps sign bits on the left, which the mask discards. Reading nibbles from high to low and skipping zeros until the first nonzero produces the canonical base-16 form. Zero is the one value whose canonical form is a single zero digit, hence the special case.

## Complexity

- **Time:** `O(1)` - exactly 8 iterations regardless of the value.
- **Space:** `O(1)` - at most 8 output characters.

## Edge cases

- `0`: `"0"`.
- `-1`: `"ffffffff"` - all 32 bits set.
- `-2^31`: `"80000000"` - only the sign bit set.
- `26`: `"1a"`.
- `15`: `"f"` - leading zero nibbles are dropped.
- `16`: `"10"`.
- Positive values never exceed 8 digits, since the maximum is `2^31 - 1 = 7fffffff`.
