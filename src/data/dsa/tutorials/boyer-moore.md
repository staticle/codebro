# Boyer-Moore search

**Boyer-Moore** compares the pattern to the text from the *right* end. When a
mismatch happens on a text character that never occurs in the pattern, the
**bad-character rule** shifts the pattern past the whole mismatched window —
no comparison is wasted on characters that cannot match.

## Operations

- **search** — align the pattern at 0 and compare right to left: Z vs C mismatches,
  Z never occurs in the pattern, so the bad-character rule shifts by `m` = 3 and the
  remaining C, B, A all match — occurrence at index 3.
- **reset** — clear the alignments and highlights; the text and pattern return to
  their starting positions.

```text
text    X Y Z A B C
pattern   A B C          → Z vs C mismatch, Z ∉ pattern → shift 3
pattern       A B C      → C, B, A all match → occurrence at 3
```

## Complexity

| operation | cost |
| --- | --- |
| best | O(n / m) |
| worst | O(n · m) |

## Applications

The engine behind `grep`-style tools: the sublinear best case makes it the
default string search for long patterns over long texts.