We are given `text`, a sequence of lowercase words separated by runs of spaces. We must return a string with the same words and the same total number of spaces, where the spaces between consecutive words are split as evenly as possible (maximizing the per-gap count) and any leftover goes at the end.

The naive trap is to use `split(" ")`: consecutive spaces produce empty tokens, which then get counted as words and corrupt both the word count and the space distribution. The reference splits on runs of whitespace instead, so only real words remain, and treats the space count separately.

## Approach

- Count the spaces: `spaces = text.count(" ")`.
- Extract the words with `text.split()`, which collapses every run of spaces.
- If there is exactly one word, no gap exists: return the word followed by all `spaces`.
- Otherwise, distribute: `cnt, mod = divmod(spaces, len(words) - 1)`.
- Join the words with `cnt` spaces and append `mod` spaces at the end.

```text
spaces = number of ' ' in text
words = text.split()            # runs of spaces collapse
if len(words) == 1:
    return words[0] + " " * spaces
cnt, mod = divmod(spaces, len(words) - 1)
return (" " * cnt).join(words) + " " * mod
```

The output uses `cnt * (w - 1) + mod = spaces` spaces, so no space is lost or created, and the words appear in their original order. `cnt = floor(spaces / (w - 1))` is the largest per-gap count that can be used uniformly across all `w - 1` gaps, so it maximizes the equal spacing; the remainder `mod < w - 1` cannot be distributed evenly and is placed at the end as the statement requires. The result has the same length as the input, because the input is exactly the concatenation of its words and its spaces.

## Complexity

- **Time:** $O(n)$ - one scan to count spaces plus one to tokenize and rebuild, with $n \le 100$.
- **Space:** $O(n)$ for the word list and output.

## Edge cases

- A single word with surrounding spaces (`"  hello  "`): returns `"hello    "`.
- No spaces at all: `cnt = 0`, the words are simply concatenated.
- Spaces divisible by the number of gaps: `mod = 0`, no trailing spaces.
- Leading and trailing spaces: both are folded into the total and redistributed.
- Multiple consecutive spaces between words: collapsed by `split()` and counted by the character scan.
