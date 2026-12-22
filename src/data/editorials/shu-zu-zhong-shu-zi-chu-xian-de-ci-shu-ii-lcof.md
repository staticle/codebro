Every value in `nums` appears exactly three times except one that appears once; find it. A frequency map is the obvious answer, but the reference keeps only 32 counters - one per bit position - and derives the answer bit by bit, which is `O(1)` space on a fixed word size. The trap is trying to XOR directly: XOR removes pairs, not triples, so a value repeated three times does not cancel.

## Approach

For each bit position `i` in `0..31`, count how many numbers have that bit set. A value occurring three times contributes three to every bit it owns, so each count is a multiple of three plus (1 if the unique number has the bit). Reducing each count modulo 3 therefore reconstructs the unique number's bits exactly.

```text
cnt = [0] * 32
for x in nums:
    for i in 0 .. 31:
        cnt[i] += x & 1
        x >>= 1
ans = 0
for i in 0 .. 31:
    if cnt[i] % 3 == 0: continue
    if i == 31: ans -= 1 << 31
    else: ans |= 1 << i
return ans
```

Bit 31 is the sign bit in a 32-bit two's-complement value. Languages with fixed-width integers set it with `|=`, but Python integers are unbounded, so the reference subtracts `1 << 31` to represent a negative 32-bit value. With the given constraint `nums[i] < 2^31` that branch never fires, but it keeps the routine correct for negative inputs.

The invariant: after the counting pass, `cnt[i] % 3` equals bit `i` of the answer, because every non-unique value contributes exactly 3 - a multiple of 3 - to each of its set bits. The reconstruction ORs precisely those bits, so the returned value equals the unique element.

## Complexity

- **Time:** `O(32n) = O(n)` - a fixed 32-bit inner loop per element.
- **Space:** `O(32) = O(1)` - the bit counters.

## Edge cases

- A single-element array: that element is returned.
- The unique value is 0: all counts are multiples of 3 and the answer is 0 (allowed by the general form even though the constraints start at 1).
- Values near `2^31`: handled; the code is explicitly 32-bit.
- Negative numbers: bit 31 is set and the sign fix reconstructs them correctly in Python.
- Repeats need not be adjacent - counting ignores order.
- Any word width works if the loop bound matches the integer type; 32 is chosen because the constraint caps values below `2^31`.
