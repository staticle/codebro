# Longest common subsequence

The **longest common subsequence** (LCS) of two strings is the longest character
sequence appearing in both *in order*, not necessarily contiguously. A table over
all prefix pairs compares each pair once: a match extends the diagonal, otherwise
the cell carries the best of the cell above and the cell to the left.

## Operations

- **table** — fill `dp[i][j]`: `dp[i-1][j-1] + 1` when `x[i] == y[j]`, otherwise
  `max(dp[i-1][j], dp[i][j-1])`.
- **answer** — read the corner `dp[m][n]`, the LCS length for the full strings.

```text
X = TABLE, Y = TAKE
match → dp[i][j] = dp[i-1][j-1] + 1
carry → dp[i][j] = max(dp[i-1][j], dp[i][j-1])
dp[5][4] = 3 → "TAE"   (K has no counterpart in X)
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(m × n) |
| space | O(m × n) |

## Applications

Diff tools, file comparison and DNA sequence alignment all build on the same
prefix-table recurrence.