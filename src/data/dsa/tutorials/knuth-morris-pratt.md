# Knuth-Morris-Pratt search

**KMP** never moves the text pointer backwards. When a mismatch happens after
some matched prefix, the **failure function** `π` says how much of the matched
prefix is also a suffix — that much can be reused, and the pattern pointer falls
back through `π` instead of rescanning text.

## Operations

- **build π** — for each pattern position, the length of the longest proper
  prefix that is also a suffix of the prefix ending there.
- **search** — advance `i` over the text and `j` over the pattern; on mismatch,
  `j = π[j-1]` (or restart at 0) while `i` stays put.
- **reset** — clear the text, pattern and π back to the empty scene, so the
  next build starts from scratch rather than extending the last one.

```text
text    A B A C A B A B
pattern   A B A B        π = 0 0 1 2
align 0: ABA matches, C ≠ B → j falls back through π, i never retreats
resume at 4: ABAB matches → occurrence at 4
```

## Complexity

| operation | cost |
| --- | --- |
| build π | O(m) |
| search | O(n + m) |

## Applications

Single-pass scanning of streams and files where the text cannot be re-read,
and the baseline for sublinear string matching.