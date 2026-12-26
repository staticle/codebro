# Boyer-Moore search

**Boyer-Moore** compares the pattern to the text from the *right* end. When a
mismatch happens on a text character that never occurs in the pattern, the
**bad-character rule** shifts the pattern past the whole mismatched window —
no comparison is wasted on characters that cannot match.

## Controls

- **Text** — the haystack. Blank means `aababcabcdabcde`; up to 18 characters.
- **Pattern** — the needle. Blank means `abcde`; up to 8 characters.

Both operations read the fields, so you can type any pair and watch the real
shifts. The `last[]` table UBC draws as a side label is rendered under the rows:
each pattern character maps to its rightmost index, and characters outside the
pattern are absent — that absence is what buys the large shifts.

## Operations

- **search** — align the pattern at its right end and compare right to left. On
  a match the window walks backward one cell; on a mismatch at pattern index
  `i` against text character `c` it shifts by `max(1, i − last[c])`, which can
  skip the whole window.
- **reset** — clear the alignments and highlights; the text and pattern return
  to their starting positions.

```text
text    a a b a b c a b c d e
pattern               a b c d e   → last: a=0 b=1 c=2 d=3 e=4

align at 4:  T[4]=b vs P[4]=e → mismatch, last[b]=1, shift 3
align at 7:  T[7]=b vs P[4]=e → mismatch, last[b]=1, shift 3
align at 10: T[10]=a vs P[4]=e → mismatch, last[a]=0, shift 4
align at 14: e matches → the window walks back d, c, b, a
→ occurrence at index 10, found in 8 comparisons
```

A character absent from the pattern gives `last[c] = −1`, so the shift is
`i + 1` — the whole pattern clears the mismatched cell in one move.

## Complexity

| operation | cost |
| --- | --- |
| best | O(n / m) |
| worst | O(n · m) |

## Applications

The engine behind `grep`-style tools: the sublinear best case makes it the
default string search for long patterns over long texts.