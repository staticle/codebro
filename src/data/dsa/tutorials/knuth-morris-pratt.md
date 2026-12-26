# Knuth-Morris-Pratt search

**KMP** never moves the text pointer backwards. When a mismatch happens after
some matched prefix, the **failure function** `π` says how much of the matched
prefix is also a suffix — that much can be reused, and the pattern pointer falls
back through `π` instead of rescanning text.

## Controls

- **Text** — the haystack. Blank means `aababcabcdabcde`; up to 18 characters.
- **Pattern** — the needle. Blank means `abcde`; up to 8 characters.

All three operations read the fields. The π row is drawn under the pattern and
fills in one cell per position while **build π** runs.

## Operations

- **build** — for each pattern position, the length of the longest proper
  prefix that is also a suffix of the prefix ending there.
- **search** — advance `i` over the text and `j` over the pattern; on mismatch,
  `j = π[j-1]` (or restart at 0) while `i` stays put. Every occurrence is
  reported, because after a hit `j` falls back through π and the scan continues.
- **reset** — clear the text, pattern and π back to the empty scene, so the
  next build starts from scratch rather than extending the last one.

```text
text    a a b a b c a b c d e
pattern   a b c d e          π = 0 0 0 0 0  (abcde has no self-overlap)
mismatch at T[1], T[3], T[6], T[10] each sends j back to 0; i never retreats
T[14] = e completes the pattern → occurrence at index 10
```

A pattern with no repeated prefix gives `π = 0 0 0 …`, and KMP degrades to a
plain scan — the win comes from self-overlap like `abab` → `π = 0 0 1 2`.

## Complexity

| operation | cost |
| --- | --- |
| build π | O(m) |
| search | O(n + m) |

## Applications

Single-pass scanning of streams and files where the text cannot be re-read,
and the baseline for sublinear string matching.