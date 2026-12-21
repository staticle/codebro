Pick exactly one integer from each row of a grid and minimize the bitwise OR of the picks. With up to `10^5` rows and values up to `10^5`, trying combinations is hopeless - the OR only depends on 17 bits, so the decision decomposes per bit. The naive trap is a DP over rows tracking the achievable OR prefix, which blows up combinatorially.

## The key observation

Bits are independent once you fix the higher bits: a candidate value `x` fits a target prefix only if it sets no bit outside the already-decided ones. Deciding from the most significant bit downward, keeping every lower bit at 0 for now, is safe - clearing a high bit can never be undone by lower choices, so greedily keeping bits at 0 whenever every row still has an escape hatch is optimal.

## Approach

Maintain `ans`, the bits forced to 1 so far. For bit `i` from high to low, form `mask = ans | ((1 << i) - 1)` - all forced high bits plus every lower bit, which we tentatively keep at 0. A row can avoid setting bit `i` if some element `x` satisfies `x | mask == mask`, i.e. `x` is a subset of `mask` and has no bit above `ans`'s range and no bit `i`. If *every* row fails that test - each row forces bit `i` on all of its elements, so any pick sets it - then bit `i` is added to `ans` and the scan of rows stops early. Otherwise the bit stays 0 and the loop moves down.

```text
minimumOR(grid):
    m = bit_length(max of all values)
    ans = 0
    for i from m - 1 down to 0:
        mask = ans | ((1 << i) - 1)
        for row in grid:
            if no x in row with (x | mask) == mask:
                ans |= 1 << i
                break        # bit i forced; stop checking rows
    return ans
```

The inner loop only breaks when a row *fails* the test: one row with no subset element is enough to force the bit, so the remaining rows are moot. The invariant is that after deciding bit `i`, `ans` equals the minimum possible OR restricted to bits at or above `i`, assuming all lower bits are free. Lower-bit freedom is the right relaxation because setting a high bit is irreversible while a lower bit only ever adds when forced - keeping bit `i` at 0 whenever every row has an escape hatch can never hurt the final value.

## Complexity

- **Time:** `O(B * m * n)` where `B <= 17` is the bit count - a full grid scan per bit.
- **Space:** `O(1)`.

## Edge cases

- Single row: the greedy reproduces the row's minimum element.
- `[[1, 5], [2, 4]]`: bit 2 stays 0, bits 1 and 0 are forced, answer 3.
- All values sharing a high bit: that bit is forced in the very first iteration.
- Values equal to 1 in every row: answer 1.
- The `max(1, ...)`-style guard is unnecessary - grid values are at least 1 - but `m` is derived from the maximum, so zero-padded rows never widen the loop.