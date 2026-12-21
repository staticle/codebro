Remove every vowel that trails at the end of a lowercase string - `'a'`, `'e'`, `'i'`, `'o'`, `'u'` - and nothing else. The string is at most 100 characters, so any linear method works; the trap is overthinking it into a vowel-frequency or counting exercise when the rule is purely positional: only the maximal suffix of vowels goes.

## Approach

Walk from the right end inward while the current character is a vowel, then return the prefix up to and including the first non-vowel. The scan stops at the first consonant, which guarantees exactly the trailing run is dropped and interior vowels - like the `e` and `a` in `"sea"` - survive untouched.

```text
trimTrailingVowels(s):
    i = length(s) - 1
    while i >= 0 and s[i] in "aeiou":
        i -= 1
    return s[0 .. i]      # prefix of length i + 1
```

The invariant is that after the loop, the suffix `s[i+1 .. end]` consists entirely of vowels and `s[i]` (when `i >= 0`) is not - so `i + 1` is precisely the length of the string with its maximal vowel suffix removed. When the loop runs off the left edge, `i = -1` and the returned slice is empty, which is exactly right for an all-vowel string. No rebuilding or filtering is needed; the answer is always a prefix of the input.

## Complexity

- **Time:** `O(n)` - one backward scan; the membership test on `"aeiou"` is constant.
- **Space:** `O(1)` beyond the returned prefix.

## Edge cases

- `"idea"`: trailing `a` goes, leaving `"id"` - the interior vowel is not touched.
- `"day"`: last character is a consonant, loop exits immediately, string unchanged.
- `"aeiou"`: the entire string is a vowel suffix, result is the empty string.
- A single consonant like `"b"`: unchanged.
- A single vowel like `"u"`: empty string.
- Trailing repeats of mixed vowels, e.g. `"abcouea"`: all seven trailing vowels are consumed by the loop.