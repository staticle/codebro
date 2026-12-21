The grid is traversed in a zigzag - row 0 left to right, row 1 right to left, and so on - while keeping only every alternate cell, starting with the very first one `(0, 0)`. The grid is at most 50 by 50, so speed is not the issue; the trap is bookkeeping. A naive simulation juggles row, column, direction and a separate skip counter, and the easy bug is resetting the skip parity at each row boundary. When a row has an odd number of columns, the next row must start on the opposite parity.

## Approach

Walk the rows in order and, for odd rows, iterate the columns backward (the reference reverses the row and then reads it forward - reversing a copy, or indexing from the end, avoids mutating the input). Keep one boolean `take`, initially true, that follows the flat traversal:

- For every cell in zigzag order, if `take` is true append its value.
- Flip `take` after every cell, taken or not, and never reset it between rows.

So the answer is simply the cells at even positions of the flattened zigzag sequence.

```text
take = true
ans = []
for i in 0 .. rows-1:
    for each cell x of row i in order (left-to-right if i even, right-to-left if i odd):
        if take:
            ans.push(x)
        take = not take
return ans
```

The invariant is that just before the `t`-th cell (0-based) of the flat zigzag order, `take` equals `t % 2 == 0`. Appending exactly then keeps every other cell starting with the first, and flipping unconditionally preserves the invariant for the next cell. Row parity alone determines the zigzag direction, so the concatenated order is exactly the required traversal. Carrying `take` across rows is what makes odd-width grids correct: an odd number of cells in a row leaves the parity flipped for the next one.

## Complexity

- **Time:** `O(m * n)` - every cell is visited once.
- **Space:** `O(m * n)` for the result, `O(1)` auxiliary (the reference reverses rows in place).

## Edge cases

- Even number of columns: each row starts with `take = true`, so the pattern repeats per row.
- Odd number of columns: the parity flips at each row boundary - the source of most bugs.
- 2x2 grid `[[1,2],[3,4]]`: order is `1,2,4,3`, kept `[1,4]`.
- 3x3 grid: order is `1,2,3,6,5,4,7,8,9`, kept `[1,3,5,7,9]`.
- The first cell is always included and the last cell is included only when the total cell count is odd.
