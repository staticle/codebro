Given an `m x n` binary matrix, return the 0-indexed row with the most ones and that count, breaking ties toward the smallest row index. Both dimensions are at most 100, so any reasonable scan is fast; the trap is in the bookkeeping. Updating the answer on `>=` instead of `>` silently returns the last tied row, and sorting rows by count throws away the index tie-break entirely. The reference keeps a single running best and only replaces it on a strictly larger count.

## Approach

Scan rows in order, count the ones in each row, and compare against the best so far. The answer starts at `[0, 0]`, which is correct for an all-zero first row and stays correct for ties because equal counts never trigger an update.

```text
ans = [0, 0]
for i in 0 .. m - 1:
    cnt = 0
    for v in mat[i]:
        cnt += v
    if cnt > ans[1]:
        ans = [i, cnt]
return ans
```

After processing rows `0..i`, `ans` is the pair `(smallest index, count)` among rows `0..i` attaining the maximum count in that prefix. The base case is row 0. For the step, a strictly larger `cnt` makes row `i` the unique best, while an equal `cnt` leaves `ans` on the earlier row, which is exactly the tie-break rule; a smaller count changes nothing. By induction the final `ans` is correct for the whole matrix.

## Complexity

- **Time:** `O(m * n)` - every cell is read once.
- **Space:** `O(1)` extra beyond the output pair.

## Edge cases

- All rows zero: the answer stays `[0, 0]`.
- A single row or a single column.
- Every row tied: the earliest row wins because updates require a strict improvement.
- `mat[i][j]` is guaranteed to be `0` or `1`, so summing the row is counting its ones.
- The matrix is never empty (`m, n >= 1`), so there is always at least one row to report.
