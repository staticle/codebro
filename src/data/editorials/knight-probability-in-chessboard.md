A knight starts at `(row, column)` on an `n x n` board and makes exactly `k` moves. At each move it picks one of its eight moves uniformly, even if that move leaves the board; once off, it stays off. Return the probability that it is on the board after the last move. Enumerating all $8^k$ move sequences is hopeless ($8^{100}$), and a common trap is shrinking the denominator to the number of on-board moves - the statement keeps it at 8.

## Approach

Define `f[h][i][j]` as the probability that a knight starting at `(i, j)` is still on the board after `h` moves.

- Base: `f[0][i][j] = 1` for every board cell - with no moves left, being on the board is certain.
- Transition: `f[h][i][j]` is the average over the eight destinations `(x, y)` of `f[h-1][x][y]`, where destinations off the board contribute 0.
- Answer: `f[k][row][column]`.

```text
f[0][i][j] = 1 for all i, j in 0..n-1
for h in 1..k:
    for i, j in 0..n-1:
        f[h][i][j] = 0
        for (di, dj) in the 8 knight moves:
            x, y = i + di, j + dj
            if 0 <= x < n and 0 <= y < n:
                f[h][i][j] += f[h-1][x][y] / 8
return f[k][row][column]
```

Correctness is by induction on `h`. For `h = 0` the claim is trivial. For `h >= 1`, condition on the first move: the eight moves are equally likely, a move off the board leaves the knight off forever (probability 0), and an on-board move to `(x, y)` leaves `h-1` moves with survival probability `f[h-1][x][y]` by the induction hypothesis. The law of total probability gives exactly the recurrence.

## Complexity

- **Time:** `O(k n^2)` - `k` layers of `n^2` cells, eight transitions each.
- **Space:** `O(k n^2)` in the reference; only the previous layer is needed, so two `n x n` layers reduce it to `O(n^2)`.

## Edge cases

- `k = 0`: returns 1, the starting cell is on the board.
- `n = 1`: any move leaves the board, so the answer is 0 for `k >= 1`.
- `n = 2`: no knight move stays on the board, so 0 for `k >= 1`.
- Corner versus center: a corner has only two on-board moves, so `n = 3, k = 2` from a corner is `(2/8)^2 = 0.0625`.
- The denominator is always 8, including moves that fall off.
- Coordinates are 0-indexed.
