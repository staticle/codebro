# Boyer-Moore search

**Boyer-Moore** compares the pattern to the text from the *right* end. When a
mismatch happens on a text character that never occurs in the pattern, the
**bad-character rule** shifts the pattern past the whole mismatched window —
no comparison is wasted on characters that cannot match.

## Operations

- **align** — start with the pattern's right end over the text's first window.
- **compare** — scan the pattern right to left; a mismatch on an absent
  character allows a shift of `m`.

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