Given an `m x n` binary grid, count every pyramidal and inverse pyramidal plot. A pyramid has a top apex `(r, c)` and height `h`: for `d = 0 .. h-1`, row `r + d` must be fertile from column `c - d` through `c + d`. An inverse pyramid is the same shape flipped vertically, with its apex at the bottom. A plot needs more than one cell, so `h >= 2`.

The naive approach enumerates apex and height and re-checks all cells of each triangle: $O(mn \cdot \min(m, n))$ at best, and much worse if the check is not incremental. A second trap is to count cell sets - pyramids overlap heavily, so the count must be organized per apex and per height.

## The key observation

A pyramid of height `h` with apex `(i, j)` exists exactly when three pyramids of height `h - 1` exist at `(i+1, j-1)`, `(i+1, j)` and `(i+1, j+1)`. Row `i+1+d` of the big pyramid is the union of the three rows of the smaller ones, and conversely every cell of the big pyramid belongs to one of the three. Because all cells must be fertile, the maximum height is `1 + min` of the three maximum heights below.

So a single DP table `f[i][j]` - the number of pyramids of height at least 2 with apex `(i, j)` - is enough, and `f` equals the maximum height minus one.

## Approach

The reference fills `f` twice, reusing the same table:

1. First pass, `i` from `m - 1` down to `0`: `f[i][j] = -1` for a barren cell; `0` on the bottom row or first/last column (no room to widen); otherwise `f[i][j] = min(f[i+1][j-1], f[i+1][j], f[i+1][j+1]) + 1` and add it to the answer. A barren neighbor has `-1`, which drives the result to `0`, so fertility is enforced automatically.
2. Second pass, `i` from `0` to `m - 1`, with the same recurrence using the row above: this counts the inverse pyramids, whose apex points down.

```text
f = m x n zeros, ans = 0
for i in m-1 .. 0:                       # pyramids, apex on top
    for j in 0 .. n-1:
        if grid[i][j] == 0: f[i][j] = -1
        else if i == m-1 or j == 0 or j == n-1: f[i][j] = 0
        else:
            f[i][j] = min(f[i+1][j-1], f[i+1][j], f[i+1][j+1]) + 1
            ans += f[i][j]
for i in 0 .. m-1:                       # inverse pyramids, apex at bottom
    for j in 0 .. n-1:
        if grid[i][j] == 0: f[i][j] = -1
        else if i == 0 or j == 0 or j == n-1: f[i][j] = 0
        else:
            f[i][j] = min(f[i-1][j-1], f[i-1][j], f[i-1][j+1]) + 1
            ans += f[i][j]
return ans
```

Correctness follows by induction on the row: the maximum height recurrence is exact because of the union argument above, so `f[i][j]` counts exactly the valid heights `2 .. h` for apex `(i, j)`. Summing over all apexes counts every pyramid once, since a pyramid has a unique apex, and the second pass repeats the argument for the flipped shape.

## Complexity

- **Time:** $O(mn)$ - two passes over the grid.
- **Space:** $O(mn)$ for `f` (the grid itself is not modified).

## Edge cases

- A single row or a single column: every cell is on a border, nothing is counted.
- `1 x 1` grid: returns `0`.
- Barren cells inside the grid block growth through the `-1` propagation.
- `[[1,1,1],[1,1,1]]`: one pyramid and one inverse pyramid, total `2`.
- Large all-ones grids produce many overlapping plots; the total stays well inside 32 bits for $mn \le 10^5$.
