# Matrix chain multiply

Matrix multiplication is associative, but the *order* decides the cost: a p×q
matrix times a q×r matrix takes p·q·r scalar multiplications. For a chain
A1 · A2 · … · An the DP table stores m[i][j] — the least cost of multiplying
Ai..Aj — and fills it by increasing chain length, so both halves of every split
are already in the table when a cell is computed.

## Controls

- **Values** — the dimension list d0 d1 … dn: matrix Ai is d(i−1)×di. Blank
  means `10 20 30 40` (three matrices); at most 6 matrices are drawn.

## Operations

- **table** — fill m by chain length: `m[i][j] = min over k of m[i][k] +
  m[k+1][j] + d[i]·d[k+1]·d[j+1]`. The diagonal is 0, and every caption names
  the winning split k.
- **recursive** — walk the naive m(i, j) call tree (top three levels, 15 nodes
  drawn): every call tries every split and re-derives the same sub-chains —
  3² = 9 calls for three matrices where the table fills 6 cells.
- **memo** — memoise each (i, j) top-down: every subproblem is computed once,
  cache hits answer without recursion, and the answer is a table read.

```text
dims 10 20 30 40   (A1 10×20, A2 20×30, A3 30×40)
m[0][0] = m[1][1] = m[2][2] = 0
m[0][1] = 10·20·30 = 6000          m[1][2] = 20·30·40 = 24000
m[0][2] = min(0 + 24000 + 10·20·40, 6000 + 0 + 10·30·40)
        = min(32000, 18000) = 18000   ← ((A1A2)A3)
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(n³) |
| space | O(n²) |

## Applications

Compiler expression evaluation and any product of chained operations picks
parenthesisation this way: the recurrence applies whenever a cost splits
additively over a binary split of the chain.