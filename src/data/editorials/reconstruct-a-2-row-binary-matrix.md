We must fill a $2 \times n$ binary matrix so that the first row sums to `upper`, the second to `lower`, and column $j$ sums to `colsum[j]`, returning any valid matrix or `[]`. The constraint that matters is that every column sum is 0, 1 or 2, which either forces the column's cells or leaves exactly one bit to place; with $n$ up to $10^5$, each column must be decided locally in one pass. The naive trap is to dump every 1-column into one row and patch later, or to only check feasibility at the very end: a row can run out midway, and the final check alone hides which column caused it. Another trap is accepting a matrix when one row is still non-zero.

## Approach

Track the remaining counts `upper` and `lower` while scanning columns:

1. `colsum[j] == 0`: both cells are 0; nothing changes.
2. `colsum[j] == 2`: both cells must be 1, so set them and decrement both counts.
3. `colsum[j] == 1`: exactly one cell is 1. Give it to the row with the larger remaining count (`upper` when `upper > lower`, otherwise `lower`) and decrement that row.
4. After each column, if either count went negative, return `[]`.

At the end, return the matrix only if both counts are exactly zero; otherwise `[]`.

```text
ans = 2 x n zeros
for j in 0..n-1:
    if colsum[j] == 2:
        ans[0][j] = ans[1][j] = 1
        upper -= 1; lower -= 1
    if colsum[j] == 1:
        if upper > lower:
            upper -= 1; ans[0][j] = 1
        else:
            lower -= 1; ans[1][j] = 1
    if upper < 0 or lower < 0:
        return []
return ans if upper == 0 and lower == 0 else []
```

Columns with sum 0 or 2 are forced. After them, only 1-columns remain, and they are interchangeable: which particular column takes which row does not matter, only how many go to each row. So the state is just the pair of remaining counts, and a completion exists after placing one more 1 exactly when both counts stay non-negative and their sum equals the number of remaining 1-columns. Assigning to the larger pile preserves that: if `upper > lower`, then `upper >= 1`, so `upper - 1 >= 0`, and the sum drops by one along with the column count. Assigning to the smaller pile can only exhaust it sooner. If the totals were wrong from the start, the greedy can go negative or finish with a positive count, and both cases are rejected. The returned matrix therefore satisfies every row and column sum, and `[]` is returned exactly when none can.

## Complexity

- **Time:** $O(n)$ - one pass over the columns.
- **Space:** $O(n)$ for the output matrix ($2n$ cells); $O(1)$ auxiliary.

## Edge cases

- A column with sum 2 while `upper` or `lower` is already 0: one count goes negative and `[]` is returned.
- `sum(colsum) != upper + lower`: caught either by a negative count or by a non-zero count at the end.
- `upper == lower` and a 1-column appears: the reference assigns it to the lower row.
- All columns 0 with `upper = lower = 0`: returns a valid all-zero matrix.
- `n = 1` with values 0, 1 or 2: handled by the same branches.
- `upper` or `lower` equal to `n`: all 1-columns go there until it is drained.
