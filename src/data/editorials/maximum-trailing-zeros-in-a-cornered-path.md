A cornered path is a simple path of adjacent cells that moves in one direction for a while, optionally turns once, and then moves in the perpendicular direction - never revisiting a cell. The product of its values gains a trailing zero for every factor `10 = 2 * 5`, so the number of trailing zeros is `min(total factors of 2, total factors of 5)`. Enumerating paths is hopeless, but the grid gives two useful facts: the exponents are additive along rows and columns, and every cornered path is an L-shape (or a straight segment) anchored at one corner cell. Prefix sums of the exponents plus one scan over all cells therefore solve it.

## Approach

1. For every cell, factor its value into `v2` twos and `v5` fives.
2. Build four 2D prefix tables: row-prefix and column-prefix sums for each of `v2` and `v5`. Any horizontal segment of a row or vertical segment of a column then has its exponents available in `O(1)` by subtraction.
3. Treat each cell `(i, j)` as the corner and evaluate the four L-shapes: left+up, left+down, right+up, right+down. Each arm includes the corner cell exactly once. For a path with `x` twos and `y` fives its contribution is `min(x, y)`; keep the maximum.

```text
for each cell (i, j):
    s2, s5 = exponents of 2 and 5 in grid[i][j]
    r2[i][j] = r2[i][j-1] + s2        # row prefix
    c2[i][j] = c2[i-1][j] + s2        # column prefix
    r5[i][j] = r5[i][j-1] + s5
    c5[i][j] = c5[i-1][j] + s5

ans = 0
for each cell (i, j):
    left  = (r2[i][j], r5[i][j])
    right = (r2[i][n] - r2[i][j-1], r5[i][n] - r5[i][j-1])
    up    = (c2[i-1][j], c5[i-1][j])
    down  = (c2[m][j] - c2[i][j], c5[m][j] - c5[i][j])
    for (h2, h5) in {left, right}:
        for (v2, v5) in {up, down}:
            ans = max(ans, min(h2 + v2, h5 + v5))
return ans
```

A product has exactly `min(v2, v5)` trailing zeros: each zero consumes one 2 and one 5, and no other prime can produce a factor of 10. The prefix tables are exact segment sums because every grid value is a positive integer and exponents add. Every cornered path lies inside one of the four L-shapes at its corner - a path with no turn is an L with an empty arm - and since all values are positive, adding the remaining cells cannot decrease either exponent total, hence cannot decrease their minimum. So maximizing over L-shapes cannot miss a better path, and every L-shape is itself a legal cornered path.

## Complexity

- **Time:** `O(m * n)` - the tables and the scan are each linear in the number of cells.
- **Space:** `O(m * n)` for the four prefix tables.

## Edge cases

- A single row or column: every L-shape degenerates to a straight segment, which the scan still covers.
- A `1 x 1` grid: the answer is `min(v2, v5)` of the single value - 1 for 10, 0 for most numbers.
- Only 2s or only 5s on the whole grid: every minimum is 0.
- Arms meeting at the corner: the corner is counted once, never twice.
- Huge products: only exponents are added, never the values, so there is no overflow.
- A path may be a single cell (zero turns); the corner cell alone is included in every L-shape.
