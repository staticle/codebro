`originalText` is written into a matrix with a fixed number of rows by filling diagonals from the top-left toward the bottom-right - first the diagonal starting at `(0,0)`, then `(0,1)`, and so on - with spaces padding the unused cells. `encodedText` is that matrix read row by row. Given `encodedText` and `rows`, recover the original string, which is guaranteed to have no trailing spaces. The length can reach `10^6`, so a bulky per-cell simulation is the trap; the padding also means a naive reconstruction returns the text with trailing spaces glued on.

## The key observation

The encoder visits cells in exactly the order the decoder wants: diagonal by diagonal, each diagonal starting on the top row at column `0, 1, 2, ...`. The only extra information needed is the row-major position of a cell, which is `x * cols + y` because `encodedText` is the row-major flattening of a `rows x cols` matrix, where `cols = len(encodedText) / rows` (the length is always divisible by `rows`).

## Approach

Compute `cols`, then for every starting column `j` walk `(x, y) = (0, j), (1, j+1), ...` while both coordinates are in range, appending `encodedText[x * cols + y]`. Finally strip trailing spaces, since the tail of the output is padding.

```text
cols = length(encodedText) / rows
ans = ""
for j from 0 to cols - 1:
    x = 0
    y = j
    while x < rows and y < cols:
        ans += encodedText[x * cols + y]
        x += 1
        y += 1
return ans with trailing spaces removed
```

The diagonal starting at column `j` is the set of cells `(t, j + t)`, which is precisely one of the encoder's fill groups, visited in the same order. So the concatenation reproduces `originalText` followed only by padding spaces written after it ended. `originalText` itself has no trailing spaces, so removing trailing spaces from the result recovers it exactly - interior spaces such as those in `"i love leetcode"` are untouched. The walk may run past the end of `originalText` into padding cells, but those are exactly the spaces that the final trim removes.

## Complexity

- **Time:** `O(rows * cols) = O(len(encodedText))` - each cell is visited at most once.
- **Space:** `O(len(encodedText))` for the output string.

## Edge cases

- `rows = 1`: every diagonal is a single cell, so the output is `encodedText` with trailing spaces removed.
- Empty `encodedText`: `cols = 0`, no diagonal runs, returns `""`.
- `rows = len(encodedText)`: `cols = 1`, only the first column starts a diagonal, so it reads down that column.
- Interior spaces must survive; only the suffix may be trimmed.
- `encodedText` is guaranteed to be a valid encoding, so no consistency checks are needed.
