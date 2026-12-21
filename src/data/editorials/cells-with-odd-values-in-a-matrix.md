Start with an $m \times n$ matrix of zeros. Each index `[r, c]` adds 1 to every cell of row `r` and every cell of column `c`, and we must count the odd cells at the end. With $m, n \le 50$ and at most 100 indices, the direct simulation is tiny, and it is the clearest way to get the answer right - the only trap is forgetting that the intersection cell `(r, c)` receives both increments, so it grows by 2 and keeps its parity.

## Approach

Allocate the matrix, then for each index increment the whole column `c` and the whole row `r` (order does not matter), and finally count the cells whose value is odd.

```text
grid = m x n zeros
for (r, c) in indices:
    for i in 0..m-1: grid[i][c] += 1
    for j in 0..n-1: grid[r][j] += 1
return count of grid[i][j] with grid[i][j] odd
```

After processing any set of indices, `grid[i][j]` equals the number of operations that touched row $i$ plus the number that touched column $j$, because each operation contributes exactly one to each. Applying the operations one at a time preserves that description, so the final matrix is correct and counting odd entries gives the answer.

The follow-up asks for $O(m + n + \text{indices})$ time. Only parities matter: keep a boolean per row and per column, toggled by each index. A cell is odd exactly when exactly one of its row and column flags is set. If $a$ rows and $b$ columns are odd, the odd cells number $a(n-b) + (m-a)b$: an odd row is odd in the $n-b$ even columns, and an even row in the $b$ odd columns.

## Complexity

- **Time:** $O(\text{indices} \cdot (m+n) + mn)$ for the reference simulation; $O(m + n + \text{indices})$ for the parity follow-up.
- **Space:** $O(mn)$ for the matrix; $O(m+n)$ for the parity counters.

## Edge cases

- The same index repeated: each application still adds a full row and column, and parity may cancel.
- $m = n = 1$: every index adds 2 to the only cell, which is always even, so the answer is 0.
- Repeated rows or columns toggle the same flag, so parity, not the count, decides the follow-up.
- The intersection cell is incremented twice per operation, not once.
- Values never overflow: at most 200 increments per cell.
