Given an `n × m` board (`X` black, `O` white, `.` empty) that currently has no flippable pieces, place one black piece and return the maximum number of white pieces it can flip. The board is at most `8 × 8`, so brute force is intended - but the rules matter: a flip can enable further flips, so a single pass around the placed piece is not enough. The naive traps are scanning only the four orthogonal directions (diagonals count too) and flipping the run nearest the new piece while ignoring the chain reaction.

## The key observation

A white piece flips when a maximal run of whites containing it is bracketed by blacks on both ends along one of the eight lines through some black piece. Flipping turns whites into blacks, which can bracket new runs, so the process is a closure: repeatedly take any black piece, flip everything it brackets, until nothing changes. Since blacks never turn white, the final set is independent of the order - a BFS over newly black pieces computes it.

## Approach

Try every empty cell as the placement. For each, copy the board, place `X`, and push it into a queue. Pop a black cell and, for each of the 8 directions, walk while the cell is `O`; if the walk stops on an in-bounds `X`, flip every `O` back along the path, count them, and enqueue them.

```text
best = 0
for each empty cell (i, j):
    g = copy of board; g[i][j] = "X"; q = [(i, j)]; flips = 0
    while q is not empty:
        (i, j) = pop q
        for each of the 8 directions (a, b):
            (x, y) = (i + a, j + b)
            while in bounds and g[x][y] == "O": (x, y) += (a, b)
            if in bounds and g[x][y] == "X":
                step back to the last "O"
                while (x, y) != (i, j):
                    g[x][y] = "X"; push (x, y); flips += 1; step back
    best = max(best, flips)
return best
```

The count in the reference is written as the Chebyshev distance `max(|x-i|, |y-j|)` between the popped piece and the last white of the run; along a unit direction that distance is exactly the run length. Each flipped piece is changed to `X`, so it is counted once and can later bracket further runs from the queue. Every legal flip is discovered because its bracketing black piece is eventually popped, and no illegal one is, because a flip requires an actual bracket. Taking the maximum over placements gives the best first move.

## Complexity

- **Time:** $O(P \cdot V \cdot 8 \cdot L)$ with $P \le 64$ empty cells, $V \le 64$ pieces, and line length $L \le 8$ - trivial for an 8×8 board.
- **Space:** $O(V)$ per simulation for the board copy and queue.

## Edge cases

- No flip is possible: `0`.
- Several directions bracket at once: all of them flip.
- Chain flips: a flipped piece can complete a line through another piece - the BFS handles it.
- Diagonal brackets count, e.g. the `XO.` pattern.
- Border and corner placements: bounds checks must run before reading the cell.
- A one-row or one-column board: only some directions exist.
- All white around the placement: no black terminates the run, nothing flips.
