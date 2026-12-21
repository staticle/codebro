Given a lowercase string, add the highest frequency among vowels (`a, e, i, o, u`) to the highest among consonants, treating a missing class as 0. The length is at most 100 and the alphabet is fixed at 26 letters, so speed is irrelevant; the real traps are misclassifying letters - `y` is a consonant here, only the five letters are vowels - and counting vowels as consonants too. The two classes partition the alphabet, so each distinct letter must land in exactly one of the two maxima.

## Approach

Count the characters, either in a 26-slot array or a frequency map, then scan the distinct letters once while keeping two running maxima: `a` for vowels and `b` for consonants. Return `a + b`.

```text
cnt = frequency of each letter in s
a = b = 0
for (c, v) in cnt:
    if c in "aeiou":
        a = max(a, v)
    else:
        b = max(b, v)
return a + b
```

Invariant: after each distinct letter, `a` is the maximum frequency among vowels seen and `b` among consonants seen. Every distinct letter is exactly one of the two and is visited once, so the final values are the required maxima; starting at 0 makes an absent class contribute nothing. Ties need no special handling, since any letter attaining the maximum gives the same sum, and the note explicitly allows choosing either. Splitting on membership in `"aeiou"` is the only classification step, so a letter can never be counted in both classes.

## Complexity

- **Time:** `O(|s|)` - one pass to count, one pass over at most 26 letters.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- No consonants (`"aeiaeia"`): `b` stays 0, answer 3.
- No vowels: `a` stays 0.
- One character: answer 1.
- All letters equal: that letter's frequency.
- `'y'`, `'w'`, `'h'`: consonants, since only `aeiou` are vowels.
- Repeated vowels: the maximum is taken, not the sum - `"aaaeee"` gives 3, not 6.
