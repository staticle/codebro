An `n x n` grid numbers its cells row-major, `grid[i][j] = i*n + j`. A snake starts at cell 0 and follows commands `UP`, `DOWN`, `LEFT`, `RIGHT`, guaranteed to stay inside the grid; return the final cell index. With `n <= 10` and at most 100 commands, the naive trap is not performance but bookkeeping: reconstructing the matrix, or updating only a linear index and special-casing left and right at row boundaries, invites off-by-one errors.

## Approach

Track the snake's coordinates `(x, y)`, initially `(0, 0)`. Each command changes exactly one coordinate: `UP` decrements the row, `DOWN` increments it, `LEFT` decrements the column, `RIGHT` increments it. Since the four command names differ in their first letter, matching on `c[0]` is enough. At the end, convert back with `x * n + y`, which is exactly the numbering from the statement.

```text
x = 0; y = 0
for c in commands:
    if c[0] == 'U': x -= 1
    elif c[0] == 'D': x += 1
    elif c[0] == 'L': y -= 1
    else: y += 1
return x * n + y
```

After every command, `(x, y)` is the cell the snake occupies: the initial value is cell 0, and each command moves one step in the named direction, which is exactly the change applied to one coordinate. The formula `x*n + y` is the problem's definition of a cell's position, so the returned value is the final cell.

## Complexity

- **Time:** `O(len(commands))` - one constant-time step per command.
- **Space:** `O(1)`.

## Edge cases

- Commands that cancel out (`RIGHT` then `LEFT`): the snake returns to the previous cell.
- A single command: the answer is the neighboring cell's index.
- Movement along a row and between rows is handled uniformly by the coordinate update, so no boundary special case is needed.
- Starting at `(0, 0)`, so `UP` and `LEFT` can never be the first command.
