Given an `m x n` grid of black (`'B'`) and white (`'W'`) pixels, a black pixel is *lonely* when no other black pixel shares its row or its column, and we return how many lonely black pixels there are. The grid is at most 500 x 500, which rules out the naive approach: for every `'B'`, rescan its whole row and column, which is `O(m n (m + n))` work in the worst case. The trap also hides in the definition - "no other black pixel" means the row and column counts must be exactly one, not at least one.

## Approach

Loneliness depends only on two numbers per cell: how many black pixels row `i` contains and how many column `j` contains. Compute both in one pass, then test every pixel in a second pass.

- `rows[i]` and `cols[j]` start at zero; each `'B'` increments its row and column counters.
- A `'B'` at `(i, j)` is lonely exactly when `rows[i] == 1` and `cols[j] == 1`; add one to the answer in that case.

```text
rows = [0] * m
cols = [0] * n
for i, row in picture:
    for j, x in row:
        if x == 'B':
            rows[i] += 1
            cols[j] += 1

ans = 0
for i, row in picture:
    for j, x in row:
        if x == 'B' and rows[i] == 1 and cols[j] == 1:
            ans += 1
return ans
```

A `'B'` at `(i, j)` is counted by `rows[i]` and `cols[j]`, so `rows[i] == 1` says it is the only black pixel in its row, and `cols[j] == 1` says the same for its column. Together those are precisely the two conditions of loneliness. Conversely, a lonely pixel is the sole `'B'` in both its row and column, so both counters equal one and the second pass counts it. Every black pixel is examined exactly once there, so nothing is counted twice.

## Complexity

- **Time:** `O(m n)` - two passes over the grid, constant work per cell.
- **Space:** `O(m + n)` for the row and column counters, independent of the grid's size.

## Edge cases

- A 1 x 1 grid containing `'B'`: both counters are one, answer `1`.
- A 1 x 1 grid containing `'W'`: answer `0`.
- A grid full of `'B'`: every row and column counter exceeds one, answer `0`.
- All white pixels: answer `0`.
- A single-row grid: a row with two black pixels makes both non-lonely even if their columns are otherwise empty.
- Two black pixels in the same column but different rows: `cols[j] == 2`, neither is lonely.
