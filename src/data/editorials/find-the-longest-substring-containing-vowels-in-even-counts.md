Given a string `s`, find the length of the longest substring in which each of the five vowels `a, e, i, o, u` occurs an even number of times (zero counts as even). `s` can have `5 * 10^5` characters, so the naive trap - testing every substring and recounting its vowels - is `O(n^2)` or worse and cannot finish.

## The key observation

Only parity matters, and parity is toggled by each occurrence: encode the five parities as a 5-bit mask and XOR the vowel's bit whenever it appears. Let `P[i]` be the mask after the first `i` characters. The substring `(l, r]` has even counts for every vowel exactly when `P[r] == P[l]`, because XOR cancels equal parities. So the problem becomes: find two equal prefix masks as far apart as possible.

## Approach

The reference solution keeps the first index where each mask appeared:

- Initialize a dictionary `{0: -1}` - the empty prefix has mask 0 at index -1.
- Walk the string with `mask = 0` and `ans = 0`. For each character `c` at index `i`, if `c` is a vowel, `mask ^= 1 << (ord(c) - ord('a'))`.
- If `mask` is already in the dictionary at index `j`, the substring from `j + 1` to `i` is even for all vowels, so `ans = max(ans, i - j)`. Otherwise store `d[mask] = i`.

```text
first = {0: -1}
mask = 0; ans = 0
for i, c in enumerate(s):
    if c in "aeiou": mask ^= 1 << (ord(c) - ord('a'))
    if mask in first:
        ans = max(ans, i - first[mask])
    else:
        first[mask] = i
return ans
```

Using the letter's own alphabet offset as the bit position still gives five distinct bits (one per vowel) and leaves the other letters untouched.

By induction, `mask` after processing `i` equals the parity vector of the prefix `s[0..i]`. For two indices `l < r` with equal masks, the XOR of the two prefixes is zero, so every vowel appears an even number of times in `s[l+1..r]`; conversely any even substring forces its endpoint masks to be equal. Storing only the first occurrence of each mask maximizes `r - l` for that mask, and every even substring is considered when its right end is processed, so the maximum is exact.

## Complexity

- **Time:** `O(n)` - one pass, constant work per character.
- **Space:** `O(2^5) = O(1)` for the dictionary (at most 32 masks), plus the input.

## Edge cases

- A string with no vowels: the mask stays 0 and the answer is the whole string.
- A single vowel: the longest even substring excludes it or includes two occurrences.
- Repeating a mask later does not overwrite the earliest index - that would only shorten candidates.
- Zero counts are even, so consonants never break a substring.
- The input is lowercase only, so no case folding is needed.
