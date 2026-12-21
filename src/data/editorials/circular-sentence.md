A sentence is a sequence of single-space-separated words with no leading or trailing spaces. It is circular when the last character of every word equals the first character of the next word, and the last word also wraps around to the first. Decide whether a given sentence (up to 500 characters) is circular.

The naive traps are checking only adjacent word pairs and forgetting the wrap-around condition, comparing whole words instead of boundary characters, and special-casing the one-word sentence incorrectly. A one-word sentence is circular exactly when its first and last characters match - which is just the wrap rule applied to itself.

## The key observation

Only boundary characters matter. Split the sentence into words; word `i` contributes its last character and word `(i + 1) % n` contributes its first. Using the modulo index handles the wrap and the single-word case uniformly, with no separate branch: for `n = 1` the comparison is the word against itself.

## Approach

The reference splits on spaces and checks every pair with `all`:

```text
words = sentence.split(' ')
n = len(words)
for i in 0..n-1:
    if words[i][-1] != words[(i + 1) % n][0]:
        return false
return true
```

The C reference avoids allocating words entirely: it scans the string, and for every space checks that the character before it equals the character after it; at the end it checks that the first character equals the last. That is the same set of conditions expressed directly on the string.

The check is exhaustive by construction: the loop covers every adjacent boundary (the space checks) plus the closing boundary from the last word to the first (the modulo pair, or the first/last comparison). If all comparisons pass, the definition of circular is satisfied; if any fails, that boundary violates it and `false` is correct. Splitting is unambiguous because words are separated by exactly one space and there is no leading or trailing space, so no empty words are produced.

## Complexity

- **Time:** $O(L)$ where `L` is the sentence length - split plus one comparison per word boundary.
- **Space:** $O(L)$ for the word list in the reference; the C variant scans in place with $O(1)$ extra space.

## Edge cases

- Single word `"eetcode"` - first and last are both `e`, so `true`.
- Single word `"Leetcode"` - `L != e`, so `false`.
- One-letter word - always circular, since its first and last character coincide.
- `"Leetcode is cool"` - fails at the `e`/`i` boundary, so `false`.
- Case matters: `"Aa"` and `"aA"` are not interchangeable; uppercase and lowercase are different characters.
- Empty words cannot occur, given the single-space, no-leading/trailing-space guarantee.
