The grid is up to $10^5 \times 10^5$, so there are up to $10^{10}$ 2x2 blocks - far too many to visit - while at most $10^4$ cells are black. The reference counts only the blocks that a black cell can touch and derives the untouched rest by subtraction. The trap is trying to iterate the grid, or counting a block once per black cell instead of once per block.

## The key observation

A block has a nonzero black count only if it contains at least one black cell. A single cell `(x, y)` belongs to at most four blocks, identified by their top-left corners: `(x, y)`, `(x, y-1)`, `(x-1, y)` and `(x-1, y-1)`. So at most `4 * |coordinates|` blocks need attention, and every other block has zero black cells.

## Approach

Use a hash map from top-left corner to black count. For each black cell, try the four candidate corners, keep those inside `[0, m-2] x [0, n-2]`, and increment their counts. Then start the answer as `[(m-1)*(n-1) - touched, 0, 0, 0, 0]` and, for each count `c` in the map, increment `ans[c]`.

```text
cnt = map corner -> black count
for (x, y) in coordinates:
    for (i, j) in [(x,y), (x,y-1), (x-1,y), (x-1,y-1)]:
        if 0 <= i < m-1 and 0 <= j < n-1:
            cnt[(i, j)] += 1
ans = [0, 0, 0, 0, 0]
ans[0] = (m-1)*(n-1) - len(cnt)
for c in cnt.values: ans[c] += 1
return ans
```

A cell contributes to a block exactly when the block's top-left corner is one of those four candidates and is in bounds, so `cnt[corner]` equals the number of black cells in that block - each cell has counted itself once for each block containing it. Corners absent from the map have zero black cells, and there are `(m-1)(n-1) - len(cnt)` of them, which fills `ans[0]`. Aggregating the map by count gives the remaining entries.

## Complexity

- **Time:** $O(c)$ expected with a hash map, where `c` is the number of coordinates - four constant checks per cell.
- **Space:** $O(c)$ for the map.

## Edge cases

- No black cells: returns `[(m-1)(n-1), 0, 0, 0, 0]`.
- `m = n = 2` with `[[0,0]]`: one block, so `[0, 1, 0, 0, 0]`.
- A black cell on the border belongs to only one or two blocks.
- All four cells of a block black: that block contributes to `ans[4]`.
- The total and `ans[0]` reach $10^{10}$, so the arithmetic needs 64 bits even though each entry is conceptually one count.
