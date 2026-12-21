An $8 \times 8$ board holds `B`, `W` and empty `.` cells. You place `color` on the empty cell `(rMove, cMove)`; the move is legal iff that cell becomes the endpoint of a good line - three or more contiguous cells in a straight line whose endpoints share a color and whose interior cells are all the opposite color. The naive trap is to look only at immediate neighbors, or to forget the diagonals: a good line needs at least one middle cell and can run in any of eight directions.

## Approach

Try all eight directions from the move cell. Walk outward one cell at a time, and:

- if the cell is empty, stop - a line cannot pass through it;
- if it is the played color after at least one step, the line is good - return `true`;
- if it is the played color on the very first step, stop - the endpoint would be adjacent, with no middle cells;
- otherwise it is the opposite color: keep walking.

```text
for each (dr, dc) in {-1, 0, 1} x {-1, 0, 1} except (0, 0):
    r, c = rMove, cMove
    steps = 0
    while 0 <= r + dr < 8 and 0 <= c + dc < 8:
        r, c = r + dr, c + dc
        steps += 1
        if steps > 1 and board[r][c] == color:
            return true
        if board[r][c] == color or board[r][c] == '.':
            break
return false
```

The played cell is treated as `color`; the move is legal iff some direction contains a run of one or more opposite cells followed immediately by a `color` cell. If such a run exists, the walk survives every opposite cell and returns `true` at the final one. Conversely, a return at step $t \ge 2$ certifies that cells $1 \ldots t-1$ are all the opposite color and cell $t$ is `color`, so the $t+1 \ge 3$ visited cells form a good line. Every direction is tried, so no good line is missed.

## Complexity

- **Time:** $O(1)$ - at most $8 \times 7$ steps.
- **Space:** $O(1)$.

## Edge cases

- No line in any direction: `false`.
- A same-colored neighbor right next to the move cell: only two cells, so it is not a good line and does not count.
- An empty cell blocking the only potential line: `false`.
- A line running off the board: the walk stops at the border.
- A direction with opposite cells but then an empty cell: `false` for that direction.
- The move cell is guaranteed empty, and `color` may be either `B` or `W`.
