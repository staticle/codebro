The input is a flat string of color-position pairs, and the question only asks which rods have seen red, green and blue. With at most 100 rings, nearly anything works, but counting rings per color or keeping a set per rod is more machinery than needed. Only **presence** matters, and there are only three colors, which makes a three-bit mask per rod the natural representation.

## Approach

Keep an array `mask` of ten integers, one for each rod. Map `R` to bit `1`, `G` to bit `2`, and `B` to bit `4`. Walk the string two characters at a time, OR the color bit into the mask of the indicated rod, and finally count how many masks equal `7` (all three bits set).

```text
bits = { "R": 1, "G": 2, "B": 4 }
mask = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]

for i from 0 to length(rings)-1 step 2:
    color = rings[i]
    rod = digit value of rings[i+1]
    mask[rod] = mask[rod] OR bits[color]

return count of j in 0..9 where mask[j] == 7
```

The invariant is that after processing any prefix of the string, bit `b` of `mask[j]` is set exactly when the corresponding color has appeared on rod `j`. OR is idempotent, so duplicate rings on the same rod and of the same color change nothing. A mask equals `7` precisely when all three color bits are present, and summing those masks counts each qualifying rod exactly once.

## Complexity

- **Time:** `O(n)` - one pass over the pairs, then a scan of ten rods.
- **Space:** `O(1)` - ten masks and a three-entry color map.

## Edge cases

- A rod with several rings of one color still has only that one bit set.
- A rod with exactly two colors has mask `3`, `5` or `6`, and is not counted.
- No rod with all three colors returns `0`.
- All ten rods can qualify, returning `10`.
- Rods with no rings keep mask `0`.
- The string length is guaranteed to be even, so every pair is complete.
