# Longest common subsequence

The **longest common subsequence** (LCS) of two strings is the longest character
sequence appearing in both *in order*, not necessarily contiguously. A table over
all prefix pairs compares each pair once: a match extends the diagonal, otherwise
the cell carries the best of the cell above and the cell to the left.

## Controls

- **S1** — the first string, X. Blank means `TABLE`; up to 10 characters.
- **S2** — the second string, Y. Blank means `TAKE`; up to 10 characters.

UBC caps both at 15 and takes them as free text; every operation here reads the
fields, and the table resizes to whatever you type.

## Operations

- **table** — fill `dp[i][j]`: `dp[i-1][j-1] + 1` when `x[i] == y[j]`, otherwise
  `max(dp[i-1][j], dp[i][j-1])`.
- **answer** — read the corner `dp[m][n]`, the LCS length for the full strings.
- **recursive** — walk the naive `lcs(m, n)` call tree: a match extends the
  diagonal, a mismatch splits into two calls and doubles the tree — for
  `TABLE`/`TAKE` about 2⁵ − 1 = 31 calls where the table fills 30 cells.
- **reconstruct** — back-trace the filled table from the corner: on a match
  move diagonally and emit the character, otherwise step toward the larger
  neighbour. This is the only operation that recovers *which* subsequence
  achieves the length — **table** and **answer** only report the count.
- **memo** — memoise each `(i, j)` subproblem: every cell is computed once and
  reused by every parent, and the answer is a table read, not a recursion tree.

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