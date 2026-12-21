Read an $m \times n$ matrix in the zigzag order of its anti-diagonals: the first diagonal goes up-right from $(0,0)$, the next goes down-left, and the direction alternates. Every cell with the same $i + j$ lies on the same diagonal, so the output is the diagonals $k = 0, 1, \dots, m+n-2$ concatenated with alternating orientation. The naive trap is simulating the direction changes with boundary reflection rules; the corner cases (hitting the last row and last column at once, or a matrix with one row) are exactly where that bookkeeping breaks.

## Approach

Treat each diagonal independently by its index $k = i + j$:

- If $k < n$, the diagonal starts at the top edge, $(0, k)$.
- Otherwise it starts at the right edge, $(k - n + 1, n - 1)$.
- Walk down-left - increment the row, decrement the column - while both indices are in range, collecting values.
- The walk always produces down-left order. Even $k$ needs up-right order, so reverse that diagonal; odd $k$ is already correct.
- Append the diagonal to the answer.

```text
ans = []
for k in 0 .. m + n - 2:
    i = 0 if k < n else k - n + 1
    j = k if k < n else n - 1
    t = []
    while i < m and j >= 0:
        t.append(mat[i][j])
        i += 1
        j -= 1
    if k is even:
        reverse(t)
    ans.extend(t)
return ans
```

Every cell $(i, j)$ belongs to exactly one diagonal, $k = i + j$, and every $k$ in the range has at least one cell. The chosen starting cell is the extreme of that diagonal: for $k < n$ it is the only cell with row $0$; for $k \ge n$ it is the only cell with column $n - 1$. From that extreme, each down-left step visits the next cell of the same diagonal exactly once, so the walk enumerates the whole diagonal and nothing else. Diagonals are disjoint and cover the matrix, and the parity rule matches the required direction (diagonal $0$ is up-right, so even diagonals are reversed after the down-left walk). Hence the concatenation is exactly the required traversal.

## Complexity

- **Time:** $O(mn)$ - each cell is visited exactly once.
- **Space:** $O(mn)$ for the output, plus $O(\min(m, n))$ for one diagonal's buffer.

## Edge cases

- A single row: every $k < n$, so each diagonal is one cell and the parity reversal does nothing; the row is returned as is.
- A single column: $k \ge n$ for all but the first diagonal, and each walk fills one cell per diagonal; the column is returned top to bottom.
- $1 \times 1$: the loop runs once and returns the only element.
- A wide rectangle crossing from the top edge to the right edge: the switch at $k = n$ is exactly where the start moves from $(0, k)$ to $(k - n + 1, n - 1)$.
- Negative values: indices drive the traversal, so values play no role.
