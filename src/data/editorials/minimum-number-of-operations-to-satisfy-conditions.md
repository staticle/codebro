We can repaint any cell to any non-negative number; afterwards each column must be constant and adjacent columns must differ. Minimize repaints. With `m` and `n` up to 1000, the naive trap is a per-column greedy ("keep the most frequent value, change ties") - it fails because a column's choice constrains its neighbors.

## The key observation

The vertical condition forces every column to be a single value, so the final grid is a sequence of column values `c_0, ..., c_{n-1}` with `c_j != c_{j+1}`. Repainting column `j` to value `c` costs `m - freq_j(c)`, independently of the other columns. That is a shortest-path problem over 10 states per column, solved by DP.

Only values `0..9` need to be considered: any other value appears in no column, so it always costs `m`, and it can be replaced by some value in `0..9` that differs from the neighbors without increasing the cost - there are 10 candidates and at most 2 forbidden neighbors.

## Approach

- `f[j][c]`: minimum operations for the first `j + 1` columns with column `j` painted `c`.
- Base: `f[0][c] = m - count of c in column 0`.
- Transition: `f[j][c] = m - count of c in column j + min over c' != c of f[j-1][c']`.
- Answer: `min over c of f[n-1][c]`.

```text
for j in 0 .. n-1:
    cnt[c] = occurrences of c in column j
    for c in 0 .. 9:
        if j == 0:
            f[j][c] = m - cnt[c]
        else:
            f[j][c] = min over c2 != c of f[j-1][c2] + m - cnt[c]
return min over c of f[n-1][c]
```

The invariant: `f[j][c]` is the minimum number of repaints making the first `j + 1` columns valid, with column `j` equal to `c`. The cost of the last column is fixed once `c` is chosen, and earlier columns interact only through `c != c'`, so the recurrence has optimal substructure. The final answer takes the best value for the last column.

## Complexity

- **Time:** `O(m * n + 10 * 10 * n)` - counting plus constant transitions per column.
- **Space:** `O(10 * n)` (or `O(10)` with a rolling array).

## Edge cases

- One column: repaint all rows to its most frequent value.
- One row: adjacent columns must differ, so the DP is a 10-color path.
- Already valid: `0`.
- `[[1],[2],[3]]`: one column with three distinct values - `3 - 1 = 2`.
- Input values above 9 are counted in `freq` but never chosen as final values, which is safe by the exchange argument above.
