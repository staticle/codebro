Every value appears exactly three times except one, which appears once; find it in linear time and constant space. The single-number trick does not carry over: XOR of three copies leaves the value itself (`x ^ x ^ x = x`), so triples do not cancel. A frequency map works but costs $O(n)$ memory, and sorting costs $O(n \log n)$. The reference solution counts bits instead of values.

## The key observation

Bit positions are independent. For bit `b`, look at how many numbers in the array have that bit set. Every value that appears three times contributes exactly three to that count; the single value contributes one if its bit is set. So

$$ \text{count}(b) \bmod 3 = \text{bit } b \text{ of the answer} $$

because $3k + t \equiv t \pmod 3$ for $t \in \{0,1\}$. Doing this for all 32 bits reconstructs the answer exactly.

## Approach

For each bit `i` from `0` to `31`, count how many numbers have bit `i` set (`(num >> i) & 1`). If the count modulo 3 is nonzero, that bit belongs to the answer.

The sign bit needs care. Bit 31 is the two's-complement sign bit: a 32-bit pattern with it set is a negative number. The reference handles it by subtracting `1 << 31` in Python (the C++ version adds `INT_MIN`) instead of OR-ing the bit in as a positive value, which would produce a wrong large positive answer. The other 31 bits are already accumulated, so the correction yields the exact negative value.

```text
ans = 0
for i = 0 to 31:
    cnt = sum((num >> i) & 1 for num in nums)
    if cnt % 3:
        if i == 31: ans -= 1 << 31
        else:       ans |= 1 << i
return ans
```

Each bit of the answer is computed independently and correctly by the modular count, so the assembled 32-bit value equals the single number. No other value can leave a residue - tripled values contribute nothing mod 3 - and the sign-bit correction is exactly the two's-complement interpretation of bit 31, so negative answers are reconstructed too.

## Complexity

- **Time:** $O(32n) = O(n)$ - 32 passes over the array, and 32 is a constant.
- **Space:** $O(1)$ - one counter and one accumulator.

## Edge cases

- A single element: every bit count is the element's own bit, mod 3 unchanged, returns it.
- Negative single value, e.g. `[-2,-2,1,1,-3,1,-2]`: bit 31 is set for the negatives, and the subtraction yields `-3`.
- `-2^31`: only the sign bit is set, so the result is exactly `-2^31`.
- The answer `0`: every bit count is a multiple of 3 and the accumulator stays `0`.
