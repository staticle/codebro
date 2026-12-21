Split an even-length string into equal halves and decide whether both halves contain the same number of vowels, counting both cases of `a e i o u`. The naive trap is to build both substrings and count separately - correct but wasteful - or to forget that uppercase vowels count. What matters is only the difference between the two counts, which one pass over mirrored positions can maintain.

## Approach

Let `n = len(s) / 2`. Walk `i` from 0 to `n-1`; add one for `s[i]` when it is a vowel and subtract one for `s[i+n]` when it is. The halves are alike exactly when the final counter is zero.

```text
halvesAreAlike(s):
    vowels = {'a','e','i','o','u','A','E','I','O','U'}
    n = s.length / 2
    cnt = 0
    for i in 0 .. n-1:
        cnt += 1 if s[i] in vowels else 0
        cnt -= 1 if s[i+n] in vowels else 0
    return cnt == 0
```

The counter is the invariant "vowels seen in the first half so far minus vowels seen in the second half so far". Because the halves are processed in lockstep, no index is counted twice or skipped: each index pair is processed once, so at the end the counter is exactly the difference of the two totals, and it is zero iff they are equal. Nothing else about the characters matters, so no other comparison is needed.

## Complexity

- **Time:** `O(n)` - each character is inspected once.
- **Space:** `O(1)` - a fixed vowel set and one counter.

## Edge cases

- Uppercase vowels count the same as lowercase ones.
- `"book"`: one vowel in each half, so `true`.
- `"textbook"`: `"text"` has one vowel, `"book"` has two, so `false`.
- Strings with no vowels at all: both halves count zero, so `true`.
- `y` is not a vowel under this definition.
- Minimum length 2: one character per half.
