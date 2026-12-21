Given a matrix, replace each `-1` with the maximum value of its column and leave everything else alone; each column is guaranteed to contain at least one non-negative value. Rows and columns are at most 50, so the work is tiny. The naive trap is a single pass in row-major order that computes the column maximum on the fly: a `-1` near the top is replaced before the rest of its column has been seen, so the true maximum may still be below it. Another trap is using the row maximum, or replacing every negative value rather than only `-1`.

## Approach

Process one column at a time. First scan the whole column for its maximum, then scan it again and write that maximum into every cell that is `-1`. The reference mutates the input matrix and returns it.

```text
for j in 0 .. n-1:
    mx = maximum of matrix[i][j] for i in 0 .. m-1
    for i in 0 .. m-1:
        if matrix[i][j] == -1:
            matrix[i][j] = mx
return matrix
```

Why two passes per column: the maximum must come from the original values, and the first pass sees them all before any write happens. Correctness: each column has a non-negative entry, so `mx >= 0`; hence `mx` is never `-1` and a cell only changes when it was `-1`. Cells with other values are never touched, and each `-1` receives exactly the maximum of its original column. Even if a replaced value were re-examined, it equals `mx` and cannot raise the maximum, so the result is stable - but the two-pass form makes that argument unnecessary.

## Complexity

- **Time:** `O(m n)` - two scans per column, i.e. `2mn` reads.
- **Space:** `O(1)` extra beyond the mutated input.

## Edge cases

- No `-1` in the matrix: every column is scanned and nothing changes.
- Several `-1`s in one column: all receive the same maximum.
- A column containing 0 and `-1`: the maximum is 0, and `-1` becomes 0.
- The maximum sits in the last row: only the two-pass order guarantees it is seen before writing.
- Minimal 2x2 matrix, e.g. `[[3,-1],[5,2]]`: column 0 has max 5, column 1 has max 2, giving `[[3,2],[5,2]]`.
- Values are at least `-1`, so no other negative number can be mistaken for the placeholder.
