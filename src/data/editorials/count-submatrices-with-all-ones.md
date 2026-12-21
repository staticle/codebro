Count the submatrices of a binary matrix that contain only ones. With `m` and `n` up to 150, enumerating every rectangle by its four corners is `O(m^2 n^2)` - over 500 million candidates in the worst case - and re-checking each rectangle is worse still. The useful structure is that a rectangle is all ones exactly when every row in it has a run of ones covering its columns.

## Approach

- First compute `g[i][j]`, the length of the run of consecutive ones ending at `(i, j)` in row `i` (zero if the cell is zero).
- Then fix each cell `(i, j)` as the bottom-right corner. Scan upward: for top row `k`, let `col = min(g[k][j], ..., g[i][j])`. Every all-ones submatrix with bottom-right `(i, j)` and top `k` has height `i - k + 1` and any width from `1` to `col`, so it contributes `col`.
- Add `col` for every `k`. The reference stops early when `col` reaches zero, since extending further up can only keep it zero.

```text
for i, j:
    if mat[i][j] == 1:
        g[i][j] = 1 + (j > 0 ? g[i][j-1] : 0)

ans = 0
for i, j:
    col = infinity
    for k from i down to 0:
        col = min(col, g[k][j])
        ans += col
return ans
```

For a fixed corner and top row, a submatrix is all ones exactly when its width `w` satisfies `w <= g[r][j]` for every row `r` between `k` and `i` - each row must contain `w` consecutive ones ending at column `j`. The largest such width is the minimum, `col`, and exactly `col` left edges work. Each all-ones submatrix has a unique bottom-right corner and top row, so it is counted exactly once in the triple sum, and no rectangle containing a zero is counted because `col` drops to zero at that row.

## Complexity

- **Time:** `O(m * n * min(m, n))` - for each of the `m n` corners we scan up to `i` rows. With 150 this is a few million additions at most.
- **Space:** `O(m n)` for `g`.

## Edge cases

- All zeros: every `g` is zero, so the answer is `0`.
- One row: each maximal run of length `L` contributes `L(L+1)/2`.
- One column: each vertical run of `L` ones contributes `L(L+1)/2` rectangles of width 1.
- All ones: `m(m+1)/2 * n(n+1)/2`.
- A zero inside a row breaks the run for every cell to its right, which `g` handles.
