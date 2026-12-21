We have an $m \times n$ grid of empty (0) and occupied (1) cells and an unlimited supply of $h \times w$ stamps that may overlap but may not cover a 1 or leave the grid. The question is whether every 0 can be covered. With $m \cdot n$ up to $2 \cdot 10^5$, trying stamp placements and re-scanning the grid is too slow, and a greedy that places stamps only when "needed" can paint itself into a corner. The key is to separate *where a stamp may go* from *what ends up covered*.

## The key observation

A stamp can be placed with top-left corner at $(i, j)$ exactly when the $h \times w$ window starting there contains no 1. Placing a legal stamp can never hurt, since it covers only 0s. Therefore the best strategy is to place a stamp at *every* legal position, and the answer is true iff every 0 cell is covered by at least one legal stamp.

Both parts become range operations: a 2D prefix sum answers "is this window all zero?" in $O(1)$, and a 2D difference array marks whole stamp rectangles for coverage, later resolved by one more prefix pass.

## Approach

Build `s`, a 2D prefix sum of the grid (1-indexed). Then for every top-left corner that fits, compute the window sum; if it is zero, add 1 to the difference array over the whole stamp rectangle using its four corners. Finally, prefix-sum the difference array: `d[i][j]` becomes the number of legal stamps covering cell `(i, j)`. Return false as soon as a 0 cell has count 0.

```text
s = 2D prefix sum of grid            # 1-indexed
d = zero array of (m + 2) x (n + 2)  # difference corners
for i in 1 .. m - h + 1:
    for j in 1 .. n - w + 1:
        x = i + h - 1; y = j + w - 1
        if window_sum(s, i, j, x, y) == 0:
            d[i][j]     += 1
            d[i][y + 1] -= 1
            d[x + 1][j] -= 1
            d[x + 1][y + 1] += 1
for i in 1 .. m:
    for j in 1 .. n:
        d[i][j] += d[i-1][j] + d[i][j-1] - d[i-1][j-1]
        if grid[i-1][j-1] == 0 and d[i][j] == 0:
            return false
return true
```

The invariant after the accumulation step is that `d[i][j]` equals the number of legal stamps whose rectangle contains cell `(i, j)`: each stamp contributed `+1` at its top-left and the prefix recurrence spreads that contribution exactly over its rectangle, with the corner signs cancelling outside it. A 0 cell with count 0 has no legal stamp that could ever cover it, so no placement strategy can succeed - returning false is justified. If every 0 is covered, the all-legal-stamps placement itself is a valid solution: it covers all zeros by the check and no ones by legality.

## Complexity

- **Time:** $O(mn)$ - prefix sum, a pass over all corners, and one accumulation pass.
- **Space:** $O(mn)$ for the two auxiliary arrays.

## Edge cases

- The stamp is larger than the grid: no legal corner exists, so the answer is true only if the grid has no 0.
- A grid of all 1s: true, trivially - nothing needs covering.
- $h = w = 1$: every 0 is its own legal stamp.
- A single row or column: the same code works, with the window degenerating along one axis.
- A 0 surrounded by 1s such that no window fits around it: caught by the coverage check.
