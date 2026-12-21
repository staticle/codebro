You are given a string `s` in which every letter appears exactly twice, and an array `distance` of length 26 where `distance[i]` is the required number of letters between the two occurrences of the `i`-th letter. Return whether `s` is well-spaced. The naive trap is searching the string twice per letter; with `s.length <= 52` that works, but one pass with 26 "last seen" slots answers everything in `O(n)`.

## Approach

Store the most recent position of each letter in a 26-slot array `d`, using 0 as "not seen yet". Iterate over `s` with 1-based positions `i` (the reference maps characters to their codes and enumerates from 1). For a character `c` let `j = c - 'a'`:

- If `d[j] > 0`, this is the second occurrence: the number of letters strictly between the two positions is `i - d[j] - 1`. If that differs from `distance[j]`, return `false`.
- Otherwise record `d[j] = i` and continue.

If the loop finishes, every letter that appears - which is every letter in `s` - has been checked and matched, so return `true`.

```text
d = [0] * 26
for i, c in enumerate(s, start=1):
    j = ord(c) - ord('a')
    if d[j] > 0 and i - d[j] - 1 != distance[j]:
        return false
    d[j] = i
return true
```

The invariant is that after the prefix ending at `i`, `d[j]` holds the 1-based position of the only occurrence seen so far of letter `j`, or 0 if none. Positions are at least 1, so 0 is an unambiguous sentinel and `d[j] > 0` exactly identifies the second occurrence - each letter appears exactly twice. The gap formula counts the indices strictly between `d[j]` and `i`, matching the definition of "number of letters between the two occurrences". Letters absent from `s` never touch their slot and are therefore ignored, as required.

## Complexity

- **Time:** `O(n)` - a single pass, one constant-time check per character.
- **Space:** `O(1)` - a fixed array of 26 integers.

## Edge cases

- `"aa"` with `distance[0] != 0`: the gap is 0, so it returns `false`; with `distance[0] == 0` it is `true`.
- Adjacent occurrences of any letter have a gap of 0.
- `distance` entries for letters not present in `s` may hold arbitrary values - they are never read.
- Each letter appears exactly twice by the constraints, so there is no third occurrence to confuse the "last position" logic.
- The 1-based indexing is what makes the zero sentinel safe; with 0-based positions the first letter at index 0 would collide with "unseen".
