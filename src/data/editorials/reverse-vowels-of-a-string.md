Reverse only the vowels of `s`, leaving every consonant where it is. Vowels are `a`, `e`, `i`, `o`, `u` in either case. The string can be $3 \cdot 10^5$ characters of printable ASCII. The naive trap is reversing by walking left to right and swapping each vowel with "the next one to be reversed" - easy to double-swap - or building the vowel list, reversing it, and substituting back, which is linear but allocates three extra buffers. The reference does a simple in-place two-pointer scan.

## Approach

Use two pointers, `i` from the left and `j` from the right. Advance `i` while it is not a vowel, retreat `j` while it is not a vowel, then swap the two vowel characters if `i < j` and move both inward. Stop when the pointers meet.

```text
cs = list(s); i = 0; j = len(s) - 1
while i < j:
    while i < j and cs[i] not a vowel: i += 1
    while i < j and cs[j] not a vowel: j -= 1
    if i < j:
        swap cs[i], cs[j]
        i += 1; j -= 1
return join(cs)
```

The `i < j` guard inside each scan matters: without it the pointers could cross while skipping consonants and the swap would touch a character that is not a vowel. The vowel membership test is done against a fixed string `"aeiouAEIOU"` (or a lookup table), which is constant work per character.

Let the vowels of `s` in left-to-right order be $v_0, v_1, \dots, v_{r-1}$. The result must place $v_{r-1-t}$ at the position of $v_t$ for every $t$. The invariant is that before each outer iteration every vowel left of `i` and every vowel right of `j` already holds its reversed value, and the vowels still between the pointers are exactly $v_t, \dots, v_{r-1-t}$. One iteration swaps the outermost pair of that remaining range, preserving the invariant. When `i >= j` at most one vowel remains, and it is already in the correct place, so the scan is complete.

## Complexity

- **Time:** `O(n)` - each pointer moves monotonically across the string, so each character is examined a constant number of times.
- **Space:** `O(n)` for the mutable character array (the output itself); only `O(1)` extra beyond it.

## Edge cases

- No vowels, or exactly one: the string is unchanged.
- All vowels: the entire string is reversed.
- Uppercase vowels: the set must include `A`, `E`, `I`, `O`, `U`.
- An odd number of vowels: the middle vowel stays in place.
- Long consonant runs at either end: skipped by the inner scans.
- Digits, punctuation and spaces: printable ASCII that is not a letter, treated as consonants.
