Decide whether one swap in one of the two strings can make them equal. A swap of two indices may be the same index, so "at most one swap" includes doing nothing. Trying every pair of positions is `O(n^2)` pairs times `O(n)` comparison - cubic if written naively - while the mismatch structure reduces the whole question to a handful of checks. The strings only differ in a few places, and one swap can only touch two of them.

## The key observation

A swap changes exactly two positions, so it can fix at most two mismatches. If there are exactly two mismatched positions `i < j`, the swap works iff `s1[i] == s2[j]` and `s1[j] == s2[i]` - the two characters must be exchanged. Zero mismatches means the strings are already equal, one mismatch can never be fixed by a swap, and three or more cannot be fixed by a single swap.

## Approach

- Scan both strings in parallel, counting mismatches in `cnt`.
- At the first mismatch, remember the pair `(c1, c2) = (s1[i], s2[i])`.
- At the second mismatch, require that `(s1[i], s2[i]) == (c2, c1)`; otherwise return `false`.
- If `cnt` ever exceeds two, return `false`.
- At the end, return `cnt != 1`: zero or two mismatches are fine, exactly one is not.

```text
cnt = 0
c1 = c2 = none
for a, b in zip(s1, s2):
    if a != b:
        cnt += 1
        if cnt > 2 or (cnt == 2 and (a != c2 or b != c1)):
            return false
        c1, c2 = a, b
return cnt != 1
```

After the scan, `cnt` is the number of mismatched positions and `(c1, c2)` is the first mismatched pair `(s1[i], s2[i])`. For `cnt == 0` the strings are equal and the answer is `true`. For `cnt == 1` no swap can help: swapping the single mismatch with any other position would break an equal position, and a self-swap changes nothing - hence `cnt != 1`. For `cnt == 2` at positions `i < j`, the only useful swap is between those two positions, and it succeeds exactly when the first mismatch is the reverse of the second, which the check `(a, b) == (c2, c1)` enforces. For `cnt > 2` at least three positions differ and one swap touches only two, so `false` is correct. The early return on a bad second mismatch only skips positions that could not change the verdict.

## Complexity

- **Time:** `O(n)` - a single pass with constant work per character.
- **Space:** `O(1)` - two remembered characters and a counter.

## Edge cases

- Already-equal strings: `cnt == 0`, returns `true` (the allowed swap can be an index with itself).
- Exactly one mismatch, e.g. `"a"` vs `"b"`: returns `false`.
- Two mismatches that are not cross-equal, e.g. `"ab"` vs `"cd"`: returns `false`.
- Two cross-equal mismatches, e.g. `"bank"` vs `"kanb"` at the ends: returns `true`.
- More than two mismatches, e.g. `"attack"` vs `"defend"`: returns `false` immediately.
- Length-1 strings: either equal (`true`) or one mismatch (`false`), both correct.
- Duplicate letters do not confuse the check - it compares the exact characters at the mismatched positions, not counts.
