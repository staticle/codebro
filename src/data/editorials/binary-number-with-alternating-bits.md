Decide whether the binary representation of `n` alternates, meaning every pair of adjacent bits differs. The constraint that matters is the 32-bit range of `n`: at most 31 shifts are needed, so a bit-by-bit scan is cheap and allocation-free. The naive trap is an off-by-one in the loop, such as comparing `n & 1` with a previous bit after shifting, or stopping one bit early and never checking the highest bit pair.

## Approach

The reference solution peels bits off the low end while remembering the last one seen.

1. Start with `prev = -1`. The sentinel means "no bit examined yet" and is distinct from both `0` and `1`, so the lowest bit needs no special case.
2. While `n` is nonzero, take `curr = n & 1`.
3. If `curr == prev`, two adjacent bits are equal, so return `false`.
4. Otherwise set `prev = curr` and shift `n` right by one.
5. If the loop finishes, every adjacent pair differed, so return `true`.

```text
prev = -1
while n > 0:
    curr = n & 1
    if curr == prev: return false
    prev = curr
    n = n >> 1
return true
```

The loop invariant is that `prev` is the bit immediately above the remaining value `n`, or `-1` before the first iteration. Each iteration compares exactly the next adjacent pair and then restores the invariant by shifting. The loop examines every bit pair from least significant to most significant, so returning `true` means no equal adjacent pair exists anywhere in the representation, which is precisely the definition of alternating bits. The scan is also equivalent to checking that `n ^ (n >> 1)` is a mask of all ones, since the shifted XOR has a zero exactly where two neighbors match.

## Complexity

- **Time:** $O(\log n)$ - one iteration per bit, at most 31 for the given range.
- **Space:** $O(1)$ - only `prev`, `curr` and the shifted value are stored.

## Edge cases

- `n = 1` (binary `1`): no adjacent pair exists, returns `true`.
- `n = 2` (`10`): alternates, returns `true`.
- `n = 3` (`11`): the lowest pair matches, returns `false` immediately.
- `n = 2^31 - 1`: all bits are ones, so it fails on the first pair.
- Powers of two have a single one followed by zeros and always return `true`.
- Negative values cannot occur per the constraints; right shift is only used on a positive value.
