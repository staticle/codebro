We are given a minesweeper board and one click, and must return the board after the reveal. A clicked mine is shown as `'X'` and ends the game. A clicked empty square shows the number of adjacent mines, or - when there are none - becomes a blank `'B'` and reveals its neighbors recursively. The board is at most 50x50, so cost is irrelevant; the traps are in the details: counting only the eight neighbors that exist, expanding only from zero-count squares, and overwriting cells before recursing so the flood fill terminates.

## Approach

Handle the click first: if `board[r][c] == 'M'`, set it to `'X'` and return.

Otherwise run a depth-first reveal from `(i, j)`:

- Count the mines `'M'` among the (at most eight) in-bounds neighbors.
- If the count is positive, write the digit and stop - numbered squares are not expanded.
- If the count is zero, write `'B'`, then recurse into every in-bounds neighbor that is still `'E'`.

Only unrevealed empties are recursed into, and a cell is overwritten before its neighbors are examined, so nothing is visited twice.

```text
if board[r][c] == 'M':
    board[r][c] = 'X'
    return board

dfs(i, j):
    cnt = number of 'M' among in-bounds neighbors of (i, j)
    if cnt > 0:
        board[i][j] = str(cnt)
        return
    board[i][j] = 'B'
    for each in-bounds neighbor (x, y):
        if board[x][y] == 'E':
            dfs(x, y)

dfs(r, c)
return board
```

Correctness: the reveal rules are applied exactly. A numbered cell is written when adjacent mines exist; a blank cell is written and its hidden neighbors revealed when there are none; nothing else is touched. The recursion is well founded: every call overwrites its cell (`'B'` or a digit) before recursing, and only cells still equal to `'E'` are recursed into, so the set of `'E'` cells strictly shrinks and the process terminates. Mines are never revealed by expansion because only `'E'` cells are visited.

## Complexity

- **Time:** `O(m * n)` - each cell is revealed at most once, with at most 8 neighborhood checks per cell.
- **Space:** `O(m * n)` for the recursion stack in the worst case (a large empty region), plus the board.

## Edge cases

- Click on a mine: only that cell changes, to `'X'`.
- Click on an `'E'` adjacent to mines: a digit, no expansion.
- 1x1 board with `'E'`: becomes `'B'`.
- Click in a corner or on an edge: the bounds checks keep the 3x3 scan valid.
- Already revealed `'B'` or digit cells: never re-expanded, since only `'E'` is recursed into.
- A click that opens a huge empty region: the recursion may reach all `m * n` cells.
