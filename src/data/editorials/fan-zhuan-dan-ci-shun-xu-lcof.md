Reverse the order of the words in a sentence while keeping each word's characters intact, with no leading or trailing spaces and exactly one space between words. The one-liner `" ".join(s.split(" ")[::-1])` is the trap: splitting on a single space keeps empty strings from runs of spaces, so `"  hello   world  "` comes back padded and double-spaced. `s.split()` with no argument fixes the whitespace, but the reference shows the underlying scan explicitly.

## Approach

Walk the string with an index `i`:

- Skip spaces until a non-space is found.
- Mark `j = i` and advance `j` while `s[j]` is not a space - `s[i..j-1]` is one word.
- Append that word and continue from `j`.

Finally join the collected words in reverse order with single spaces.

```text
words = []
i, n = 0, len(s)
while i < n:
    while i < n and s[i] == " ": i += 1
    if i < n:
        j = i
        while j < n and s[j] != " ": j += 1
        words.append(s[i .. j - 1])
        i = j
return " ".join(words reversed)
```

The invariant is that after each outer iteration, `words` holds exactly the maximal non-space runs of the processed prefix, in order. The skip loop removes separators, the inner loop consumes exactly one maximal run, and `i` resumes at its end - so no run is split, merged, or duplicated, and empty strings are never appended. Reversing the list and joining with a single space therefore produces the words in reverse order, each unchanged, separated by exactly one space, with no leading or trailing space. Punctuation is never treated specially, matching the statement that it is an ordinary letter.

## Complexity

- **Time:** `O(n)` - each character is visited a constant number of times.
- **Space:** `O(n)` for the word list and the result.

## Edge cases

- All spaces (or empty input): no words are collected, so it returns the empty string.
- Leading/trailing spaces: skipped by the outer scan and never emitted.
- Multiple spaces between words: collapsed to one by the join.
- A single word: returned as-is, without surrounding spaces.
- Punctuation, e.g. `"world!"`: stays attached to its word; only spaces separate words.
- Tabs or other whitespace are not special - the statement treats only the space character as a separator.
