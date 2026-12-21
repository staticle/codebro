We count `3 x 3` subgrids of a `row x col` grid that are magic squares: the nine cells are distinct numbers from `1` to `9`, and every row, column and both diagonals sum to the same value. Grid values can be `0..15`, not just digits, and subgrids overlap, so every top-left corner must be considered. The naive traps are to check only rows and columns, to forget that values must be exactly `1..9` and distinct, or to assume the whole grid is already a digit square.

## The key observation

If the nine values are exactly `1..9`, their total is `45`, so any line that sums to the common value must sum to `15`. A direct check of range, distinctness, three rows, three columns and two diagonals is therefore both exact and cheap: there are at most `8 x 8` top-left positions with nine cells each.

## Approach

- For every `(i, j)` with `i + 3 <= row` and `j + 3 <= col`, run a check on the `3 x 3` block.
- In the check, walk the nine cells. Reject any value below `1` or above `9`, insert it into a set, and add it to its row sum, its column sum, the main diagonal (`x - i == y - j`) and the anti-diagonal (`x - i + y - j == 2`).
- Reject if the set has fewer than nine entries (a duplicate) or the two diagonal sums differ.
- Reject if any row or column sum differs from the diagonal sum; otherwise count one.

```text
count = 0
for i in range(row):
    for j in range(col):
        if i + 3 > row or j + 3 > col:
            continue
        seen = empty set
        rows = [0, 0, 0]
        cols = [0, 0, 0]
        diag = anti = 0
        for x in i..i+2:
            for y in j..j+2:
                v = grid[x][y]
                if v < 1 or v > 9:
                    reject this block
                seen.add(v)
                rows[x - i] += v
                cols[y - j] += v
                if x - i == y - j: diag += v
                if x - i + y - j == 2: anti += v
        if len(seen) != 9 or diag != anti:
            reject
        if any rows[k] != diag or cols[k] != diag:
            reject
        count += 1
return count
```

The checks are exactly the definition: every value is in `1..9`, the set has nine entries so they are distinct, and all eight lines share one sum. Conversely, a magic square passes every check, since its common sum equals both diagonals and all rows and columns. Each `3 x 3` subgrid has a unique top-left corner, so the double loop visits each candidate exactly once and the count is correct.

## Complexity

- **Time:** `O(row * col)` - nine cells per top-left position, constant work per cell.
- **Space:** `O(1)` extra - the set holds at most nine values.

## Edge cases

- Fewer than three rows or columns: no subgrid, answer `0`.
- A single cell such as `[[8]]`: `0`, because the bounds check rejects it.
- Values `10..15` or `0` disqualify a block.
- Duplicate values disqualify a block even if all sums match.
- A block containing `1..9` but with unequal line sums is not counted.
- Overlapping magic squares are counted independently, one per top-left corner.
