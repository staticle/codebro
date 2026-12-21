The grid can be `1000 x 1000`, and we count triples of `1` cells that form a right triangle: one cell shares its row with a second and its column with a third. Enumerating triples is the trap - even per corner, choosing a row mate and a column mate is fast, but checking all pairs of cells is $O((mn)^2)$ and hopeless. The count has to be assembled from per-row and per-column totals.

## The key observation

Fix the right-angle corner `(i, j)`, which must contain a `1`. Every other `1` in row `i` is a valid horizontal leg, every other `1` in column `j` is a valid vertical leg, and any pair of them forms a right triangle with corner `(i, j)`. So the corner contributes `(row[i] - 1) * (col[j] - 1)` triangles. The corner of a right triangle is unique - the two legs meet only there - so summing this over all `1` cells counts each triangle exactly once.

## Approach

- First pass: accumulate `row[i]` and `col[j]` counts of ones.
- Second pass: for each `1` cell, add `(row[i] - 1) * (col[j] - 1)` to a 64-bit answer.

```text
rows = [0] * m; cols = [0] * n
for i in 0..m-1:
    for j in 0..n-1:
        rows[i] += grid[i][j]
        cols[j] += grid[i][j]

ans = 0
for i in 0..m-1:
    for j in 0..n-1:
        if grid[i][j] == 1:
            ans += (rows[i] - 1) * (cols[j] - 1)
return ans
```

The counts are exact by construction: `rows[i] - 1` is the number of other ones in the row and `cols[j] - 1` the number of other ones in the column. Because the two choices are independent and the corner is fixed, the product is the number of triangles with that corner, and uniqueness of the corner makes the sum exact. The answer needs 64 bits: a full `1000 x 1000` grid of ones gives about $10^{12}$ triangles, which overflows a 32-bit integer - the Python reference is fine, while C++ and Java return `long long` / `long`.

## Complexity

- **Time:** `O(m n)` - two passes over the grid.
- **Space:** `O(m + n)` for the row and column counts.

## Edge cases

- A single row or a single column: one of the two factors is always zero, so the answer is `0`.
- No `1` cells: `0`.
- All ones: each of the `mn` corners contributes `(m-1)(n-1)`, giving `mn(m-1)(n-1)`; for `1000 x 1000` this is about $10^{12}$.
- A `1 x 1` grid: `0`, since no legs exist.
