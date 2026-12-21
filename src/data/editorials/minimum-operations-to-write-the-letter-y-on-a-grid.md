Only two digits matter in the final picture: the shared value on the Y and the shared value off it, and they must differ. That is just `3 * 2 = 6` assignments to try. The naive trap is editing the grid for each assignment and recounting mismatches, or getting the shape wrong - the center cell belongs to all three strokes yet is a single cell, and the diagonals stop at the middle row while the vertical stem starts there. Counting the cells once by group turns every assignment into a constant-time formula.

## Approach

Classify each cell as on the Y when it lies on the main diagonal above the center row, on the anti-diagonal above the center row, or on the middle column at or below the center row. Tally how often `0`, `1`, `2` appear among Y cells (`cntY`) and among the rest (`cntO`). For a target pair `(a, b)` with `a != b` - value `a` on the Y, `b` elsewhere - every Y cell not already `a` and every non-Y cell not already `b` must change, so the cost is `n*n - cntY[a] - cntO[b]`. Take the minimum over the six valid pairs.

```text
cntY = [0, 0, 0]
cntO = [0, 0, 0]
for i in 0..n-1:
    for j in 0..n-1:
        onY = (i == j and i <= n//2)
           or (i + j == n-1 and i <= n//2)
           or (j == n//2 and i >= n//2)
        if onY: cntY[grid[i][j]] += 1
        else:   cntO[grid[i][j]] += 1
ans = n*n
for a in 0..2:
    for b in 0..2:
        if a != b:
            ans = min(ans, n*n - cntY[a] - cntO[b])
return ans
```

For a fixed pair the cost formula is exact: each cell is independent, and a cell costs one operation exactly when it does not already hold its target value. Every legal Y writing chooses such a pair, and every pair can be realized, so the minimum over pairs is the optimum. The `a != b` filter enforces the third requirement.

## Complexity

- **Time:** `O(n^2)` - one pass to classify and count, then nine constant-time checks.
- **Space:** `O(1)` - two frequency arrays of size three.

## Edge cases

- `n = 3`: the Y is the two top arms plus the center, and the stem is only the center cell.
- The center `(n//2, n//2)` satisfies all three stroke conditions but is counted once because the tally happens once per cell.
- The diagonal conditions use `i <= n//2`, which includes the center; the stem uses `i >= n//2`, which also includes it.
- Already-valid grids cost `0`; a grid with only one digit present still needs the other group changed to a different digit.
