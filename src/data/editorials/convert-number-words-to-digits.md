Parse a lowercase string from left to right: whenever a digit word (`zero` through `nine`) starts at the current position, append its digit and consume the whole word; otherwise skip exactly one character. The result is the digit string. With $|s| \le 10^5$ this is a linear scan, and the trap is over-thinking the parse: the rule is positional and deterministic, so no lookahead, trie, or backtracking is needed, and "skip exactly one" means a failed position never discards two characters.

## Approach

At each position `i`, compare the slice `s[i..i+m)` against each of the ten words. On a match, append the word's index as a digit, advance `i` by `m - 1` (the loop's own increment completes the word), and break to the next position. With no match, fall through and let the loop advance by one - the mandated skip.

```text
words = ["zero", "one", ..., "nine"]
ans = []
i = 0
while i < n:
    for j, w in enumerate(words):
        if s[i : i + len(w)] == w:
            ans.append(str(j))
            i += len(w) - 1
            break
    i += 1
return join(ans)
```

The loop implements the specification literally. Each iteration decides one position: either a word matches there - consumed in full, because `i += len(w) - 1` plus the loop's `+1` lands exactly after the word - or the position is skipped by one character. Two distinct words of the same length can never both equal the same slice, so at most one word can match at any position, which makes testing all ten and breaking on the first unambiguous. Characters inside a consumed word are never re-examined, and unmatched characters are simply never emitted.

## Complexity

- **Time:** $O(n)$ - ten comparisons of at most five characters per position, a small constant factor.
- **Space:** $O(n)$ for the output; the word table is fixed.

## Edge cases

- No word ever completes (`"zeero"`): the result is the empty string.
- A word ending exactly at the string end must still match; the `i + m <= n` guard handles truncation.
- A partial word before the end is ignored, not partially matched (`"onefo"` gives `"1"`).
- The skip rule resolves overlaps: in `"zthree"`, the failed `z` is skipped by one and `"three"` still parses.
- Back-to-back words (`"onetwo"` -> `"12"`) each consume from their own start position.