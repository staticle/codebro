A palindrome reads the same in both directions, so every character in it must be mirrored - except possibly the single character in the middle. Given a bag of letters (case sensitive), we want the length of the longest palindrome we can assemble. The constraint that matters is the alphabet, not `n`: there are only 52 possible characters. The naive trap is to sort and try to pair greedily from the ends, or to forget that at most one odd character can be used in the center - and that `"A"` and `"a"` are different characters.

## Approach

Count the occurrences of every character. For each count `c`, at most `2 * (c // 2)` copies can be used as mirror pairs. Sum those, then add one if anything is left over:

```text
counts = frequency of each character in s
ans = sum over counts of (c // 2) * 2
if ans < len(s): ans += 1
return ans
```

The leftover test is simply `ans < len(s)`: if every character is fully consumed by pairs, all counts are even and no center character remains; otherwise some odd count leaves at least one character, and exactly one of them can sit in the middle.

This is both an upper bound and a construction. In any palindrome, each character occupies at most `c // 2` pairs plus at most one center slot, so the length is at most the formula. Conversely, take `c // 2` copies of each character for the left half, mirror it, and place one leftover character in the center if there is one - that string is a valid palindrome of exactly the computed length.

## Complexity

- **Time:** `O(n)` - one pass to count, then one pass over at most 52 counts.
- **Space:** `O(1)` - the frequency map is bounded by the alphabet (or `O(min(n, 52))` if the map itself counts as storage).

## Edge cases

- `s = "a"`: one count of 1, `ans = 0`, then `0 < 1` adds the center, returns `1`.
- `s = "bb"`: `ans = 2 = len(s)`, no center, returns `2`.
- `s = "abccccdd"`: pairs give `4 + 2 = 6`, one leftover `a` or `b` centers it, returns `7`.
- `s = "Aa"`: two distinct counts of 1, returns `1` - case matters.
- All counts even, e.g. `"abba"`: returns the full length.
