Decide whether some permutation of `s` is a palindrome. Length is up to 5000. Generating permutations is the naive trap - up to 5000! of them, duplicates besides. The structural fact is simple: in a palindrome, positions mirror each other, so every character count is even except - when the length is odd - exactly one count, the center.

## Approach

1. Count occurrences in a 26-slot array; the constraints guarantee lowercase letters.
2. Count how many slots are odd.
3. Return whether that count is less than 2.

```text
cnt[26] = 0
for c in s:
    cnt[c] += 1

odd = 0
for x in cnt:
    odd += x % 2

return odd < 2
```

If a palindromic permutation exists, reading it from both ends pairs every character except at most the middle one, so at most one count is odd - that direction is necessary. Conversely, if at most one count is odd, put half of each count on the left, the odd character (if any) in the middle, and mirror the left half; that constructs a palindrome using exactly the multiset - so the condition is sufficient. `odd < 2` allows 0 for even lengths and at most 1 for odd ones, and an odd-length string cannot have 0 odd counts anyway.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass over 26 slots.
- **Space:** `O(1)` - 26 counters (or `O(Σ)` for a general alphabet).

## Edge cases

- Length 1: true.
- `"code"`: four odd counts, false.
- `"aab"`: one odd count (`b`), true.
- `"aa"`: zero odd counts, true.
- Even length with any odd count: false, since the center must be empty.
- Maximum length (5000 characters): the single counting pass is unaffected.
- Characters beyond lowercase letters would need a map, but the constraints exclude them.
