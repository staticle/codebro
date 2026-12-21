The matrix shrinks column by column: each operation deletes the greatest remaining element of every row and adds the maximum of those deleted values to the answer. Return the total after all rows are empty. A direct simulation with heaps costs $O(m n \log n)$ and is easy to get subtly wrong around ties; a naive re-scan is $O(m n^2)$. The reference solution is a sort followed by a column scan.

## The key observation

Within a row the sequence of deleted values is fixed: after `r` operations the `r` largest elements of that row are gone, regardless of how ties were broken. So if every row is sorted ascending, round `r` deletes column `n-1-r` from every row, and the value added is the maximum of that column. The total is the sum over columns of the column maximum - the order of the operations no longer matters.

## Approach

Sort each row ascending. Then, for each column `j`, compute the maximum over all rows and add it to the answer.

```text
for each row in grid:
    sort(row)
ans = 0
for j in 0..n-1:
    t = 0
    for i in 0..m-1:
        t = max(t, grid[i][j])
    ans += t
return ans
```

After sorting, row `i` in round `r` deletes `grid[i][n-1-r]`; the "delete any of the duplicates" freedom only permutes equal values, so the multiset of deleted values per row and round is invariant. The maximum added at round `r` is therefore exactly `max_i grid[i][n-1-r]`, and summing over rounds is the same as summing over columns. The algorithm computes precisely that, so it returns the answer for every tie-breaking choice.

## Complexity

- **Time:** $O(m n \log n)$ - sorting all rows dominates; the column scan is $O(mn)$.
- **Space:** $O(1)$ extra - rows are sorted in place (beyond the input).

## Edge cases

- `1 x 1` matrix: the single value is deleted and returned.
- One row: every round adds the deleted element itself, so the answer is the row sum.
- One column: only the largest element overall is added once.
- All entries equal to `v`: each of the `n` rounds adds `v`, so the answer is `n * v`.
- Duplicates and ties: the deleted multiset is unchanged by tie-breaking, so the result is stable.
- Values are at most 100 and the matrix at most $50 \times 50$: no overflow concerns.
