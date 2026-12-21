A cell is special when it holds a `1` and is the only `1` in its row and the only `1` in its column. The naive check re-scans a full row and column for every `1`, which is quadratic in the number of cells in the worst case. Since only the counts matter, one tally pass reduces the test for each cell to three integer comparisons.

## Approach

- Allocate `rows` of length `m` and `cols` of length `n`, all zero.
- Scan every cell once and add `mat[i][j]` to `rows[i]` and to `cols[j]`.
- Scan again and count cells where `mat[i][j] == 1` and `rows[i] == 1` and `cols[j] == 1`.

```text
rows = [0] * m
cols = [0] * n
for i in 0..m-1:
    for j in 0..n-1:
        rows[i] += mat[i][j]
        cols[j] += mat[i][j]
ans = 0
for i in 0..m-1:
    for j in 0..n-1:
        if mat[i][j] == 1 and rows[i] == 1 and cols[j] == 1:
            ans += 1
return ans
```

For a cell containing a `1`, "all other elements in row `i` are 0" is equivalent to the row sum being exactly 1, because the cell itself contributes the only 1. The same equivalence holds for column `j`. So the three-part test is precisely the definition of a special position, and each cell is examined once in each pass, so every special cell is counted exactly once and nothing else is.

## Complexity

- **Time:** `O(m * n)` - two passes over the matrix.
- **Space:** `O(m + n)` for the row and column tallies.

## Edge cases

- `1 x 1` matrix `[[1]]`: the single cell is special, answer 1.
- All zeros: no cell qualifies, answer 0.
- A row with two 1s disqualifies both cells in that row, even if their columns are clean.
- A `1` sharing its column with another `1` is not special, since the column sum is 2.
- Rectangular matrices: the tallies use the actual `m` and `n`.
- Binary entries only, so summing is the same as counting.
