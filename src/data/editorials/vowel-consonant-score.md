Given a string of lowercase letters, spaces, and digits, count the vowels `v` and consonants `c`, then return `floor(v / c)` when there is at least one consonant, and 0 otherwise. The string is tiny - length at most 100 - so there is no algorithmic trap; the only real pitfalls are bookkeeping: spaces and digits are neither vowels nor consonants, and the no-consonant case must not divide by zero.

## Approach

One pass. Classify every character as vowel, consonant, or ignored. Count all letters, subtract the vowels to get the consonants, and apply the guard before the integer division.

```text
v = 0; letters = 0
for ch in s:
    if ch is a lowercase letter:
        letters += 1
        if ch in "aeiou": v += 1
c = letters - v
return 0 if c == 0 else v // c
```

Each character lands in exactly one bucket: a vowel increments both `v` and `letters`, a consonant increments only `letters`, and everything else is skipped - so `letters - v` is the consonant count with no double counting. Integer division of non-negative integers is floor division, matching the spec's rounding rule, and the `c == 0` guard reproduces the "otherwise 0" clause exactly, including the case where the string contains no letters at all. There is no separate "no vowels" case: with `v = 0` the floor of `0 / c` is 0 automatically.

## Complexity

- **Time:** `O(n)` - one pass with constant work per character.
- **Space:** `O(1)`.

## Edge cases

- A string of only digits and spaces: `c == 0`, score 0.
- A string with no consonants, like `"aeiou"`: score 0 by the guard, not by division.
- No vowels: `v = 0`, and `0 // c` is 0 for any positive `c`.
- A single character always scores 0, whether it is a vowel or a consonant.
- Digits or spaces interleaved mid-string: ignored entirely, never counted toward either total.
- The input is lowercase only, so no case-folding is needed before the vowel test.
