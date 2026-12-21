An `n x n` matrix (with `n <= 10`) must be rewritten so that every diagonal of the bottom-left triangle, including the main diagonal, is non-increasing, and every diagonal of the top-right triangle is non-decreasing. Diagonals are identified by `i - j`: the bottom-left ones have `i >= j`, the top-right ones have `i < j`. The trap is sorting rows or columns, or sorting a diagonal in the wrong direction - the two triangles use opposite orders.

## Approach

Handle one diagonal at a time: collect its cells, sort them, and write them back in the required direction. The reference walks the bottom-left diagonals from the start cell `(k, 0)` for `k = n-2 ... 0` (the main diagonal is `k = 0`; the single corner cell `(n-1, 0)` needs no work), then the top-right diagonals from `(k, n-1)` for `k = n-2 ... 1`.

For each diagonal it collects cells down-right (or up-left for the top-right ones), sorts ascending, and refills the same cells with `popLast()` - largest first in traversal order. Down-right traversal is the diagonal's natural order, so the bottom-left diagonals end up non-increasing. The top-right diagonals are traversed up-left, the reverse of their natural order, so largest-first there means non-decreasing down-right.

```text
n = len(grid)
for k in n-2 down to 0:              # d = k >= 0: bottom-left + middle
    cells = []
    i, j = k, 0
    while i < n and j < n:
        cells.push(grid[i][j]); i += 1; j += 1
    sort(cells)
    i, j = k, 0
    while i < n and j < n:
        grid[i][j] = cells.popLast()
        i += 1; j += 1
for k in n-2 down to 1:              # d = k - (n-1) < 0: top-right
    cells = []
    i, j = k, n-1
    while i >= 0 and j >= 0:
        cells.push(grid[i][j]); i -= 1; j -= 1
    sort(cells)
    i, j = k, n-1
    while i >= 0 and j >= 0:
        grid[i][j] = cells.popLast()
        i -= 1; j -= 1
return grid
```

Every cell lies on exactly one diagonal `d = i - j`, and the two loops cover all of them: `d >= 0` starts at `(d, 0)`, `d < 0` starts at `(n-1+d, n-1)`. Sorting and rewriting permutes each diagonal's values, so the multiset on every diagonal is preserved and only the order changes. Writing the ascending-sorted values from the end gives descending order along the traversal; for the bottom-left that is the required non-increasing order, and for the top-right the traversal is reversed, which turns it into the required non-decreasing order.

## Complexity

- **Time:** `O(n^2 log n)` - at most `2n-1` diagonals of at most `n` cells, each sorted.
- **Space:** `O(n)` for one diagonal's buffer.

## Edge cases

- `n = 1`: both loops are empty, the matrix is returned unchanged.
- Length-1 diagonals (the two corners) are skipped; sorting them would be a no-op.
- Duplicate values: any order of equal values is valid.
- Negative values sort normally.
- An already-correct matrix is rewritten with identical values.
