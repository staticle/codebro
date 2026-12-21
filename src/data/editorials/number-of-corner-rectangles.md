Count axis-aligned rectangles in a binary grid whose four corners are 1; the interior is irrelevant and the four corners must be distinct. The grid is up to 200 x 200 with at most 6000 ones. The naive approach enumerates row pairs and column pairs - `O(m^2 n^2)`, up to 1.6 billion checks - and the opposite trap is validating whole submatrices, which does far more work than the definition requires.

## The key observation

A rectangle is fixed by two rows and two columns. If columns `i` and `j` have both been 1 in `r` earlier rows, then a later row with 1 in both `i` and `j` closes exactly `r` new rectangles.

## Approach

- Keep `cnt[(i, j)]` = the number of rows processed so far with 1 in both columns `i` and `j`.
- For each row, for every pair `i < j` with `row[i] == row[j] == 1`: add `cnt[(i, j)]` to the answer, then increment `cnt[(i, j)]`.
- Return the answer.
- Fixing the order `i < j` stores each column pair once, so nothing is double counted.

```text
ans = 0
cnt = empty map
for row in grid:
    for i in 0 .. n - 1:
        if row[i] == 1:
            for j in i + 1 .. n - 1:
                if row[j] == 1:
                    ans += cnt[(i, j)]
                    cnt[(i, j)] += 1
return ans
```

Before a row is processed, `cnt[(i, j)]` equals the number of earlier rows with 1 in both columns. Each such earlier row, together with the current row and columns `i` and `j`, is exactly one corner rectangle. Every rectangle is generated once - at its bottom row, with its unique column pair - so the additions are exactly the rectangles, with no double counting.

## Complexity

- **Time:** `O(m n^2)` - at most `200 * 200 * 199 / 2` pair checks, about 4 million.
- **Space:** `O(n^2)` for the column-pair counts, at most 19900 entries.

## Edge cases

- One row: no earlier row exists, so the answer is 0.
- One column: no column pair exists, so the answer is 0.
- All ones in a 3 x 3 grid: `C(3,2) * C(3,2) = 9` rectangles.
- Sparse grid: only pairs of ones in a row are ever examined.
- Corners 1 with zeros inside: still counted, since only corners matter.
- Wide grid, single row of ones: 0, because a rectangle needs two rows.
