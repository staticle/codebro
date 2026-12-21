Given an `m x n` integer matrix, return the width of every column, where a column's width is the length of its longest integer written in decimal - the minus sign included. With at most 100 x 100 cells and values in `[-10^9, 10^9]` this is a scan; the traps are representation details: `0` has length 1, negatives are one character longer than their magnitude, and digit-counting with `log10` is off by one at exact powers of ten and undefined at 0.

## Approach

Compute each column's maximum representation length by scanning rows:

1. Initialize `ans` with `n` zeros.
2. For each row and column `j`, measure `w = length(str(grid[r][j]))` - `str`/`String.valueOf` already includes the sign.
3. Set `ans[j] = max(ans[j], w)`.

The Python reference writes the same scan as `[max(len(str(x)) for x in col) for col in zip(*grid)]`: `zip(*grid)` transposes the matrix into column tuples, and each column's width is the maximum over its entries.

```text
findColumnWidth(grid):
    n = length(grid[0])
    ans = [0] * n
    for row in grid:
        for j in 0 to n - 1:
            w = length(string(row[j]))    # '-' counts for negatives
            ans[j] = max(ans[j], w)
    return ans
```

After all rows are processed, `ans[j]` is the maximum of `len(str(grid[r][j]))` over every row `r`, which is exactly the width of column `j` - the maximum length of its integers, where length means digit count plus one for the sign when negative. Taking a maximum is associative and commutative, so the row order does not matter; the transpose formulation computes the same maximum per column.

## Complexity

- **Time:** `O(m * n * d)` with `d <= 11` digits per number, i.e. `O(m * n)` effectively.
- **Space:** `O(n)` for the answer (the Python version's `zip` adds `O(m)` transient per column tuple).

## Edge cases

- Single row and single column: each column's width is that one number's length.
- Negatives: `-10` has width 3; `-1` has width 2.
- Zero: width 1.
- Exact powers of ten: `1000` is 4 characters; `log10`-based digit counts are a classic off-by-one here.
- Mixed signs in one column: the maximum picks whichever is longer.
- `-10^9`: 11 characters, still small; nothing is negated, so no overflow concerns.
- The column count comes from the first row; the matrix is rectangular by the constraints.
