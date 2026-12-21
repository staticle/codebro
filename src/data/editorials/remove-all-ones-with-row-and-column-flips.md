Flip any rows and columns of a binary matrix; decide whether all `1`s can be removed, with up to `300 x 300` cells. The naive traps are greedy flipping (zero the first row, then fix columns, and so on) or searching over flip combinations - `2^(m+n)` is impossible, and greedy choices are not forced.

## The key observation

Suppose row flips `f[r]` and column flips `c[j]` (each 0 or 1) zero the matrix. Then `grid[r][j] xor f[r] xor c[j] = 0`, i.e. `grid[r][j] = f[r] xor c[j]`. For two rows `r1, r2`: `grid[r1][j] xor grid[r2][j] = f[r1] xor f[r2]` for every `j` - a constant. So any two rows are either identical or exact complements. Conversely, if that holds, the flips exist.

## Approach

Normalize every row against the first row: if the row starts with the same bit as `grid[0][0]` keep it, otherwise complement it. Rows that were equal or complementary become identical, so the matrix is solvable iff the set of normalized rows has size one.

```text
seen = set()
for row in grid:
    if row[0] == grid[0][0]:
        t = tuple(row)
    else:
        t = tuple(1 - x for x in row)
    seen.add(t)
return len(seen) == 1
```

If the answer is true, all rows are equal or complementary as shown above, so normalization collapses them to one tuple. If normalization gives one tuple, flip the columns where `grid[0]` has a `1` - row 0 becomes all zeros and every other row becomes either all zeros or all ones - then flip the all-ones rows. So the condition is both necessary and sufficient.

## Complexity

- **Time:** `O(m * n)` - each cell is read and normalized once.
- **Space:** `O(m * n)` worst case for the set of tuples (at most `m` rows of length `n`).

## Edge cases

- `[[0]]`: true; `[[1]]`: true (flip the row).
- A checkerboard like `[[0,1],[1,0]]`: rows are complements, true.
- `[[1,1,0],[0,0,0],[0,0,0]]`: row 0 normalizes differently from the zero rows, false.
- All rows identical: true.
- A single column: every row is trivially equal or complementary to row 0, so always true.
