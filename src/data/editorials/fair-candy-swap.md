Alice and Bob each own boxes of candy; swap exactly one box each so their totals match, and return the two sizes. With arrays up to 10^4 long, checking every pair is 10^8 comparisons - the naive trap. The totals are known up front, so the required partner of a chosen box can be computed directly instead of searched for.

## The key observation

Let `A` and `B` be the two totals. After swapping Alice's `a` for Bob's `b`, Alice has `A - a + b` and Bob has `B - b + a`. Setting them equal gives

`b = a - (A - B) / 2`.

So with `diff = (A - B) / 2`, every candidate Alice box `a` determines exactly one Bob box `b = a - diff`. A hash set of Bob's boxes answers "does Bob have it?" in constant time. The problem guarantees a valid answer, so the scan always finds one.

## Approach

- Sum both arrays.
- Compute `diff = (sum(alice) - sum(bob)) >> 1`; the total candy is even whenever a swap can equalize the totals, so the shift is exact.
- Put every Bob box in a set.
- For each Alice box `a`, check whether `a - diff` is in the set; return `[a, a - diff]` on the first hit.

```text
diff = (sum(aliceSizes) - sum(bobSizes)) >> 1
bob = set(bobSizes)
for a in aliceSizes:
    b = a - diff
    if b in bob:
        return [a, b]
```

After the swap the two totals are equal exactly when `b - a = B - A`, i.e. `b = a - (A - B) / 2 = a - diff`. The loop tries every possible Alice box, and for each one only the unique Bob box that could balance the totals, so any returned pair is valid. The guarantee of at least one answer means the loop cannot fall through; the reference's `null`/empty fallback is unreachable.

## Complexity

- **Time:** `O(m + n)` - one pass to sum, one to build the set, one to scan Alice's boxes.
- **Space:** `O(n)` for the set of Bob's box sizes.

## Edge cases

- Single boxes: `[2]` and `[1, 3]` returns `[2, 3]`.
- Equal totals are excluded by the constraints, but `diff = 0` would still work: it looks for the same size on both sides.
- Duplicate sizes are harmless; the set collapses them.
- Negative `diff` (Alice has less) works: it flips the sign of the lookup.
- Any valid pair is accepted, so the first hit is fine.
