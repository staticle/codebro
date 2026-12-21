The grid is a matrix of positive integers, and we may make exactly one straight cut - after some row or after some column - so that both pieces are non-empty and have equal sums. The naive trap is to recompute both sides for every candidate cut, which is `O(m n (m + n))`; with up to 10^5 cells that is too slow, and it also hides two easy conditions: an odd total can never be split evenly, and a cut at the border leaves an empty piece.

## The key observation

Let `S` be the total sum. A cut produces sums `P` and `S - P`, which are equal exactly when `2 P = S`. So one running prefix per direction is enough: walk the rows adding each row's sum, and after every row check `2 * P == S` (except after the last row); then repeat over columns.

## Approach

Sum the rows into `pre`. After adding row `i`, `pre` is the top part of the cut after row `i` and `S - pre` is the bottom, so a match is a valid horizontal cut as long as `i` is not the last row. Then reset `pre` and repeat with column sums (in Python, `zip(*grid)` yields the columns). Positive entries make each prefix strictly increasing, so at most one cut per direction can match; returning immediately is safe.

```text
S = sum of all cells
if S is odd:
    return false

pre = 0
for i in 0 .. m-1:
    pre += sum(grid[i])
    if i < m-1 and 2*pre == S:
        return true

pre = 0
for j in 0 .. n-1:
    pre += sum(grid[r][j] for r in 0 .. m-1)
    if j < n-1 and 2*pre == S:
        return true

return false
```

Every horizontal cut is examined exactly once, with `pre` equal to the sum above it; the guard `i < m-1` makes the bottom non-empty, and the top is non-empty because it contains at least one row. The check `2 * pre == S` is precisely equality of the two sides. The same holds for vertical cuts by the column pass. Hence the function returns true exactly when a valid partition exists.

## Complexity

- **Time:** `O(m n)` - each cell is added once per direction.
- **Space:** `O(1)` beyond the input.

## Edge cases

- One row: only vertical cuts are possible (the row loop never passes the guard).
- One column: only horizontal cuts.
- `1 x 2` or `2 x 1`: true exactly when the two cells are equal.
- Odd total: immediately false.
- All entries equal and an even number of cells: the middle cut works.
- Cut after the first row/column is checked like any other; border cuts are rejected.
