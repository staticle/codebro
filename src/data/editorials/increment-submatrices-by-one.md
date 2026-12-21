Start with an `n x n` zero matrix and apply up to `10^4` queries, each adding 1 to every cell of a rectangle. Return the final matrix. Simulating each query touches every cell of its rectangle: worst case `10^4 * 500 * 500 = 2.5 * 10^9` updates, which is the trap. Each query is a range update, and range updates compose additively.

## The key observation

A rectangle add can be encoded as four point updates in a 2D difference array: `+1` at the top-left corner, `-1` just below and just right of it, and `+1` at the bottom-right diagonal successor. One 2D prefix sum then reconstructs the matrix, because each cell's value becomes the sum of all difference entries in the rectangle from the origin to it.

## Approach

Allocate `mat` as `n x n` zeros. For each query `(x1, y1, x2, y2)`, apply the four corner updates, skipping any corner outside the matrix - the array has exactly `n` rows and columns, so there is no sentinel border. Then run a row-major prefix sum in place: each cell adds the value above and the value to the left, and subtracts the value diagonally above-left, which those two terms counted twice.

```text
mat = n x n zeros
for (x1, y1, x2, y2) in queries:
    mat[x1][y1] += 1
    if x2 + 1 < n: mat[x2 + 1][y1] -= 1
    if y2 + 1 < n: mat[x1][y2 + 1] -= 1
    if x2 + 1 < n and y2 + 1 < n: mat[x2 + 1][y2 + 1] += 1

for i in 0..n-1:
    for j in 0..n-1:
        if i > 0: mat[i][j] += mat[i - 1][j]
        if j > 0: mat[i][j] += mat[i][j - 1]
        if i > 0 and j > 0: mat[i][j] -= mat[i - 1][j - 1]
return mat
```

For a single query, a difference entry at `(r, c)` contributes to the prefix sum at `(i, j)` exactly when `i >= r` and `j >= c`. The four entries therefore contribute `[i>=x1][j>=y1] - [i>=x2+1][j>=y1] - [i>=x1][j>=y2+1] + [i>=x2+1][j>=y2+1]`, which factors into `[x1<=i<=x2] * [y1<=j<=y2]`: 1 inside the query rectangle and 0 outside. Skipped corners are exactly those whose indicator is always false for in-matrix cells. Summing over queries gives the number of rectangles covering each cell - precisely what the operations produce.

The in-place scan is inclusion-exclusion: when `(i, j)` is processed, the cells above and to the left already hold prefix sums over their own origin rectangles, and their intersection `[0..i-1] x [0..j-1]` was counted twice, so subtracting the diagonal prefix sum corrects it. By induction `mat[i][j]` becomes the sum of the original difference entries in `[0..i] x [0..j]`.

## Complexity

- **Time:** `O(q + n^2)` - four constant updates per query plus one pass over the matrix.
- **Space:** `O(1)` extra - the output matrix is reused as the difference array.

## Edge cases

- A query covering the whole matrix: only the `+1` at `(0, 0)` survives.
- A query ending at the last row or column: its negative corners are skipped.
- `n = 1`: the single query `[0,0,0,0]` gives `[[number of queries]]`.
- Overlapping queries: contributions simply add.
- Single-row or single-column rectangles: the corner cancellation still holds.
- Repeated identical queries: each covered cell equals the number of repetitions.
