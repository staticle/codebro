Two equal characters in the current string are close when their index distance is at most `k`; the right one merges into the left, and merges repeat until nothing is close. Merges are ordered: always the smallest left index, then the smallest right index. The string is at most 100 characters, so a simulation that rebuilds the string after every merge is safe but awkward; the naive trap is trying to work with original indices, which silently shift every time a character to the left disappears.

## Approach

Build the answer as a list and track, for each letter, the index of its most recent surviving occurrence inside the answer. A new character is dropped exactly when it lands within `k` positions of that recorded index. Because the answer list *is* the current string, the recorded index is already in current-string coordinates, and no bookkeeping of shifted positions is ever needed.

```text
mergeCharacters(s, k):
    last = empty map from character to index in ans
    ans = []
    for c in s:
        cur = length(ans)
        if c in last and cur - last[c] <= k:
            continue
        ans.append(c)
        last[c] = cur
    return join(ans)
```

The tie-breaking rule needs one small argument. If several earlier copies of `c` sit within `k`, the stated rule merges `c` into the one with the smallest left index; the reference merges into the *most recent* one. Both choices delete `c` and leave the string contents identical, so the resulting string is the same and the choice does not matter. Scanning left to right and checking only the nearest kept copy automatically realizes some legal merge order, so the simulation stays faithful.

The invariant is that after processing a prefix of `s`, `ans` equals the current string once all merges forced by that prefix have been applied, and `last[c]` is the index of `c`'s latest kept copy. When `c` arrives, any kept copy within `k` forces a merge, so skipping `c` is exactly the merge the rules mandate; otherwise `c` survives and becomes the newest copy. Merges never move a kept copy leftward-in-effect: they only delete characters to the right of their partner, so a distance that failed once can never shrink later. That makes the single pass complete without re-scanning.

## Complexity

- **Time:** `O(n)` - one pass over the string, with `O(1)` work per character (26 letters).
- **Space:** `O(n)` for the answer, plus at most 26 map entries.

## Edge cases

- `"abca", k = 3`: the two `a`'s are exactly `k` apart, so they merge into `"abc"` - distance `k` is inclusive.
- `"aabca", k = 2`: the first pair merges; the surviving `a` and the later `a` are now 3 apart, so nothing more happens.
- `"yybyzybz", k = 2`: after the first `y` merge, the next `y` at distance 2 also merges - chains cascade through the single pass.
- All characters equal with `k >= n`: everything collapses to one character.
- No repeated letters: the string is returned unchanged.
- `k` larger than the string length behaves like the all-merge case per letter.