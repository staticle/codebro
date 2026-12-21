The matrix is sorted in non-increasing order both along each row and down each column, so every row is a block of non-negatives followed by a block of negatives, and the boundary shifts monotonically. The task is just the total count, but the implied follow-up is the interesting part: an $O(m+n)$ walk instead of touching all $mn$ cells. The naive traps are assuming the sort is ascending and binary-searching the wrong direction, or scanning every cell when the structure makes most of them predictable.

## The key observation

Start at the bottom-left corner. If that cell is non-negative, then everything above it in the same column is also non-negative (the column only decreases downward), so the whole column is useless - move right. If it is negative, then everything to its right in the same row is also negative (the row only decreases rightward) - count the rest of the row and move up.

## Approach

Maintain `i` as the current row and `j` as the current column, beginning at `(m-1, 0)`. While `i >= 0` and `j < n`: if `grid[i][j] >= 0`, increment `j`; otherwise add `n - j` to the answer and decrement `i`. Each step eliminates either one row or one column, so at most `m + n` steps are needed.

```text
i = m - 1
j = 0
count = 0
while i >= 0 and j < n:
    if grid[i][j] >= 0:
        j += 1
    else:
        count += n - j
        i -= 1
return count
```

Invariant: every row below `i` has been fully counted, and every entry in rows `0..i` and columns `0..j-1` is non-negative. Initially both parts are empty. If `grid[i][j] >= 0`, column monotonicity gives `grid[r][j] >= grid[i][j] >= 0` for all `r <= i`, so column `j` contains no negatives in the remaining rows and `j` can advance. If `grid[i][j] < 0`, row monotonicity gives `grid[i][c] <= grid[i][j] < 0` for all `c >= j`, so the remaining suffix of row `i` is exactly `n - j` negatives; counting it and moving up is exact. The loop ends with `i < 0` (all rows counted) or `j = n` (no remaining column can hold a negative above row `i`), so `count` is complete.

## Complexity

- **Time:** $O(m+n)$ - each iteration increments `j` or decrements `i`.
- **Space:** $O(1)$.

## Edge cases

- No negatives: the walk moves right across the bottom row, answer 0.
- All negative: each cell counts `n` and moves up, answer `mn`.
- Single row: either the row is scanned rightward or its negative suffix is counted once.
- Single column: each negative cell counts one and moves up.
- Zeros: treated as non-negative and skipped, which is correct since only negatives count.
