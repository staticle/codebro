A partially filled `9 x 9` board is valid when no digit repeats in any row, in any column, or in any of the nine `3 x 3` boxes; empty cells (`.`) are ignored, and validity says nothing about solvability. The board is fixed-size, so any correct scan is `O(1)`; the real trap is checking the three rules separately and forgetting that a single cell participates in all three groups at once - a duplicate can only be spotted when the second copy is seen, and it must be checked against every group that cell belongs to.

## Approach

Keep three `9 x 9` boolean tables: `row[i][d]`, `col[j][d]` and `sub[k][d]`, where `d` is the digit `1-9` zero-indexed and `k` identifies the box. Scan every cell once:

- Skip `.`.
- Convert the character to `d` (`int(c) - 1`).
- Compute the box index as `k = (i // 3) * 3 + j // 3`, which numbers the boxes row-major.
- If the digit is already marked in *any* of the three groups, the board is invalid.
- Otherwise mark all three and continue.

```text
row, col, sub = three 9x9 tables of false
for i in 0..8:
    for j in 0..8:
        c = board[i][j]
        if c == ".": continue
        d = int(c) - 1
        k = (i // 3) * 3 + j // 3
        if row[i][d] or col[j][d] or sub[k][d]:
            return false
        row[i][d] = true
        col[j][d] = true
        sub[k][d] = true
return true
```

The invariant is that after processing a prefix of cells, each table entry is true exactly when that digit has appeared in that row, column or box among the processed cells. A rule violation exists precisely when some group contains a digit twice; the second occurrence is always the later cell, and at that moment the check fires. Conversely, if the scan finishes, no group ever received a duplicate, so all three rules hold. Since every cell is tested against all three of its groups, no violation can slip through.

## Complexity

- **Time:** `O(81) = O(1)` - one constant-work visit per cell.
- **Space:** `O(1)` - three fixed `9 x 9` tables.

## Edge cases

- An all-empty board is valid.
- A duplicate within a row, column or box returns `false` immediately.
- The same digit in different boxes of the same row is still a row violation - checked separately from the box table.
- Digits outside `1-9` never appear in a well-formed board; the conversion assumes the stated alphabet.
- A board that is valid but unsolvable still returns `true`, as required.
