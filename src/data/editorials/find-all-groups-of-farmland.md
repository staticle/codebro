The matrix contains rectangular groups of `1`s, and no two groups are four-directionally adjacent, so every group is an isolated axis-aligned rectangle. For each one, report `[top, left, bottom, right]`. A generic flood fill with a visited matrix would work, but it needs `O(mn)` extra memory and bookkeeping; the rectangle guarantee lets a single scan find each group from its unique top-left corner and measure it without marking anything.

## Approach

- Scan every cell `(i, j)` in row-major order.
- A cell starts a group only if it is `1`, the cell to its left is not `1` (or it is at column 0), and the cell above is not `1` (or it is at row 0). That is exactly the top-left corner of a rectangle.
- From the corner, walk down column `j` while the cell below is `1`, giving the bottom row `x`.
- Then walk right along row `x` while the next cell is `1`, giving the right column `y`.
- Append `[i, j, x, y]`.

```text
for i in 0 .. m-1:
    for j in 0 .. n-1:
        if land[i][j] == 0: continue
        if j > 0 and land[i][j-1] == 1: continue
        if i > 0 and land[i-1][j] == 1: continue
        x = i
        while x + 1 < m and land[x+1][j] == 1: x += 1
        y = j
        while y + 1 < n and land[x][y+1] == 1: y += 1
        ans.append([i, j, x, y])
return ans
```

Every group is a non-empty rectangle, so it has exactly one cell that is both its minimum row and minimum column: its top-left corner. For that cell the left and upper neighbours are outside the group (or out of bounds), so the scan accepts it; for any other `1` in the group one of those neighbours is also `1`, so it is rejected. The downward walk stays inside the group because the rectangle is fully filled, and it stops at the first `0`, which must lie just below the bottom edge - another group touching there would be four-adjacent. The rightward walk along the bottom row does the same for the right edge. Hence each group yields exactly one entry with its true corners, and the entries appear in the order the scan meets the groups.

## Complexity

- **Time:** `O(mn)` - the outer scan touches every cell once, and the two walks only traverse cells belonging to groups; a group's column and bottom row are disjoint from the other groups' work.
- **Space:** `O(1)` besides the output.

## Edge cases

- No farmland: returns `[]`.
- A single `1`: returns `[[i, j, i, j]]`.
- The whole matrix is farmland: one entry `[0, 0, m-1, n-1]`.
- One row or one column: the rectangles degenerate to segments and both walks handle them.
- Groups that touch only diagonally: they are distinct, and the corner test - which looks only left and up - still separates them.
