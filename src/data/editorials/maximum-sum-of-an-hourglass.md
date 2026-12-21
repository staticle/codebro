An hourglass is the seven-cell figure made of a 3-cell top row, one center cell and a 3-cell bottom row, so every hourglass is identified by its center `(i, j)` and needs `1 <= i < m - 1`, `1 <= j < n - 1`. The grid has at least 3 rows and 3 columns and every entry is non-negative. The trap is treating the shape as a plain 3x3 square: the two middle side cells do not belong to the hourglass, so a sliding 3x3 window sum overcounts. There is also nothing to rotate or mirror - the shape is fixed.

## Approach

- Keep `ans = 0`; all entries are non-negative, so an empty floor is safe.
- Iterate over every possible center `(i, j)`, skipping the border.
- Sum the full 3x3 square around the center with a double loop.
- Subtract `grid[i][j - 1]` and `grid[i][j + 1]`, the two cells that a 3x3 square includes but an hourglass does not.
- Update `ans` with the resulting hourglass sum and return it.

```text
ans = 0
for i in 1 .. m-2:
    for j in 1 .. n-2:
        s = 0
        for x in i-1 .. i+1:
            for y in j-1 .. j+1:
                s += grid[x][y]
        s -= grid[i][j-1] + grid[i][j+1]
        ans = max(ans, s)
return ans
```

Every hourglass is uniquely determined by its center, and every cell with `1 <= i < m - 1` and `1 <= j < n - 1` is the center of exactly one hourglass fully contained in the grid. The 3x3 square sum counts exactly the seven hourglass cells plus the two middle side cells, and those two are precisely what the code subtracts, so `s` is the hourglass sum. Taking the maximum over all centers therefore yields the maximum hourglass sum. The initial `0` never beats a real hourglass because each one has seven non-negative cells.

## Complexity

- **Time:** `O(m n)` - each center takes constant work (nine additions).
- **Space:** `O(1)` beyond the input.

## Edge cases

- Exactly `3 x 3`: one center, `(1, 1)`, so there is a single candidate.
- Many rows but three columns: centers run down the middle column only.
- All zeros: every hourglass sums to `0` and `ans` stays `0`.
- Values up to `10^6`: the largest sum is `7 * 10^6`, which fits in a 32-bit signed integer.
- Non-square grids: the loop bounds use `m` and `n` independently.
