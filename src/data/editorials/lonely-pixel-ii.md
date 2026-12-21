This is the stricter variant of the lonely-pixel problem. A black pixel at `(r, c)` is lonely only if row `r` and column `c` both contain exactly `target` black pixels **and** every row that has a black pixel in column `c` is identical to row `r`. The per-pixel reading of the rules would rescan rows and compare whole rows for every `'B'`; with up to 200 x 200 cells that is wasteful and easy to get subtly wrong. The useful observation is that the second rule is a property of the *column*, not of an individual pixel: all rows sharing a black column must be the same row pattern.

## Approach

Precompute two indexes in one pass:

- `rows[i]`: number of black pixels in row `i`.
- `g[j]`: the list of row indices that contain a black pixel in column `j`.

Then judge each column once. For column `j`, take its first row `i1`:

- If `rows[i1] != target`, skip: the rows in this column cannot satisfy rule one.
- If `len(g[j]) == rows[i1]` and every row in `g[j]` equals `picture[i1]`, add `target` to the answer.

```text
rows = [0] * m
g = map from column to list of rows
for i, row in picture:
    for j, x in row:
        if x == 'B':
            rows[i] += 1
            g[j].append(i)

ans = 0
for j, rows_in_col in g:
    i1 = rows_in_col[0]
    if rows[i1] != target:
        continue
    if len(rows_in_col) == rows[i1]:
        if all(picture[i2] == picture[i1] for i2 in rows_in_col):
            ans += target
return ans
```

Why the test is sufficient: `len(g[j])` is the number of black pixels in column `j`, so together with `rows[i1] == target` the equality `len(g[j]) == rows[i1]` says both the row and the column have exactly `target` black pixels. The `all(...)` check is exactly rule two for row `i1`. Every `'B'` in such a column then satisfies both rules, and there are `target` of them, hence `ans += target`. In the other direction, a lonely pixel forces all three conditions for its column, so its column contributes and each qualifying pixel is counted exactly once - columns are disjoint sets of pixels.

## Complexity

- **Time:** `O(m n)` to build the indexes, plus row comparisons: each black pixel can trigger an `O(n)` comparison, so `O(m n^2)` worst case; with the 200 x 200 limit this is small, and comparisons usually stop at the first mismatch.
- **Space:** `O(m n)` worst case for `g` (every cell black), plus `O(m)` for the row counts.

## Edge cases

- A single `'B'` with `target = 1`: row and column counts are one and the row trivially equals itself, answer `1`.
- `target` larger than any row count: every column is skipped, answer `0`.
- Two rows sharing a column but differing elsewhere: the `all(...)` check fails, that column contributes `0`.
- Identical rows, each with `target` black pixels in the same columns: every column with black pixels contributes `target`.
- Columns with no black pixels never appear in `g` and contribute nothing.
- All-white grid: `g` is empty, answer `0`.
