Count submatrices that contain `grid[0][0]`, have the same number of `'X'` and `'Y'`, and at least one `'X'`. The grid has up to $10^6$ cells; there are $O(m^2 n^2)$ submatrices, so enumerating them is the naive trap. The condition "contains the top-left corner" is the lever: it collapses the search space from four boundaries to two.

## The key observation

A submatrix containing `grid[0][0]` must start at row 0 and column 0, so it is exactly a prefix rectangle `[0, i) x [0, j)` for some `i, j >= 1`. There are only `m * n` of those. With 2D prefix counts of `'X'` and `'Y'`, each one is checked in `O(1)`.

## Approach

- Build `s[i][j][0]` = number of `'X'` and `s[i][j][1]` = number of `'Y'` in rows `< i`, columns `< j` (1-based table).
- Fill it with inclusion-exclusion: `s[i][j] = s[i-1][j] + s[i][j-1] - s[i-1][j-1]`, then add the current cell if it is not `'.'`.
- The reference indexes the pair by `ord(cell) & 1`: `'X'` is 88 (even, index 0), `'Y'` is 89 (odd, index 1).
- Count every `(i, j)` where `s[i][j][0] > 0` and the two counts are equal.

```text
s = (m+1) x (n+1) x 2 zeros
ans = 0
for i in 1 .. m:
    for j in 1 .. n:
        for t in {0, 1}:
            s[i][j][t] = s[i-1][j][t] + s[i][j-1][t] - s[i-1][j-1][t]
        c = grid[i-1][j-1]
        if c != '.':
            s[i][j][ord(c) & 1] += 1
        if s[i][j][0] > 0 and s[i][j][0] == s[i][j][1]:
            ans += 1
return ans
```

The invariant is that `s[i][j][t]` counts cells of type `t` in the prefix rectangle `[0, i) x [0, j)` - the recurrence is the standard union of the top and left rectangles minus their overlap, plus the new corner cell. Every submatrix containing `(0,0)` is `[0, i) x [0, j)` for exactly one pair `(i, j)`, so testing each pair once counts each candidate submatrix exactly once, and the two conditions tested are precisely equal frequency and at least one `'X'`.

## Complexity

- **Time:** `O(m n)` - constant work per cell.
- **Space:** `O(m n)` for the prefix table; the recurrence only needs the previous row, so `O(n)` would suffice.

## Edge cases

- All `'.'`: every prefix has `'X' = 0`, so the answer is 0 - the `> 0` check is what enforces "at least one X".
- `grid[0][0] == 'Y'`: every prefix has more `'Y'` than `'X'`, answer 0.
- One row or one column: prefixes are intervals starting at the corner, still handled.
- A single `'X'` cell: `X = 1`, `Y = 0`, not counted.
- Balanced counts at a larger prefix but unbalanced earlier: each pair is judged independently.
