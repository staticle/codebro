Each building is a point `[x, y]` in an `n x n` city, and all coordinates are unique. A building is covered when in each of the four directions - left, right, above, below - there is at least one other building. Concretely, that means in its row (same `y`) there is a building with smaller `x` and one with larger `x`, and in its column (same `x`) there is a building with smaller `y` and one with larger `y`. The naive trap is, for every building, scanning its whole row and column, or comparing pairs of buildings, which is `O(b^2)` for `b` buildings.

## The key observation

To know whether a direction is occupied you do not need the full row or column - only its extremes. For a building at `x` in row `y`, a left neighbor exists exactly when `min(xs in row y) < x`, and a right neighbor exactly when `x < max(xs in row y)`. Both horizontal directions at once reduce to `min < x < max`, and the vertical check is the same with `y` and the column.

## Approach

1. Group the `y` coordinates by `x` (each column's `y`s) and the `x` coordinates by `y` (each row's `x`s).
2. Sort every list - or, as the C variant does, keep only the minimum and maximum of each row and column, which gives the same endpoints.
3. For each building, check `rowMin[y] < x < rowMax[y]` and `colMin[x] < y < colMax[x]`, and count the matches.

```text
rows = map y -> list of x
cols = map x -> list of y
for (x, y) in buildings:
    rows[y].append(x)
    cols[x].append(y)
sort every list

ans = 0
for (x, y) in buildings:
    if rows[y][0] < x < rows[y][-1]
       and cols[x][0] < y < cols[x][-1]:
        ans += 1
```

Invariant: `rows[y]` contains exactly the `x` coordinates of buildings in row `y`, so after sorting `rows[y][0]` and `rows[y][-1]` are the leftmost and rightmost buildings there. The strict inequalities mean a building strictly inside the row's span has buildings on both sides, while one sitting at an extreme does not - correctly, since nothing lies beyond it in that direction. The column check is identical. Hence a building is counted exactly when all four directions are occupied.

## Complexity

- **Time:** `O(b log b)` for sorting the grouped lists plus `O(b)` for the final scan.
- **Space:** `O(b)` for the groups, or `O(n + b)` with min/max arrays.

## Edge cases

- A building at the leftmost or rightmost position of its row: not covered, even if the other axis is fine.
- All buildings in one row: every column list has a single entry, `min < max` fails, answer 0.
- Only two buildings: 0.
- Buildings on the border `x = 1` or `x = n`: never covered, since one horizontal direction is necessarily empty.
- `n` is only a bound; the grid itself is never materialized.
