`moves` lists the cells played in order, alternating `A` (`X`) and `B` (`O`), and the game is guaranteed valid. We must return the winner, `"Draw"` when the board is full, or `"Pending"` otherwise.

The naive approach rebuilds the `3 x 3` board and checks all eight lines after every move. That is fine at this size, but it does unnecessary work, and the reference solutions take a sharper route: only the player who moved last can have won, so only that player's marks need counting.

## The key observation

In a valid game, play stops the moment someone wins, so a winner is necessarily the player who made the last move. Starting from the last move and walking backwards two at a time visits exactly that player's marks. Eight counters - three rows, three columns, two diagonals - are enough to detect a completed line.

## Approach

Initialize `cnt[0..7]`. For `k = n-1` down to `0` step `-2`, where `(i, j) = moves[k]`:

- `cnt[i] += 1` for row `i`.
- `cnt[j + 3] += 1` for column `j`.
- If `i == j`, `cnt[6] += 1` for the main diagonal.
- If `i + j == 2`, `cnt[7] += 1` for the anti-diagonal.
- If any counter equals `3`, return `"A"` when `k` is even, else `"B"`.

After the loop, return `"Draw"` if `n == 9`, else `"Pending"`.

```text
n = len(moves)
cnt = [0] * 8
for k = n-1 down to 0 step -2:
    (i, j) = moves[k]
    cnt[i] += 1
    cnt[j + 3] += 1
    if i == j: cnt[6] += 1
    if i + j == 2: cnt[7] += 1
    if any(cnt) == 3:
        return k even ? "A" : "B"
return n == 9 ? "Draw" : "Pending"
```

Move `k` belongs to `A` exactly when `k` is even (A moves first), so parity identifies the player. Because only the last player's marks are added, a counter reaching three means that player completed a row, column, or diagonal - no other player can be reported. If a winner exists, their winning line is fully present among their moves and is detected; if not, no counter reaches three and the board is either full (`"Draw"`) or still has moves (`"Pending"`). The counters classify lines correctly: rows and columns are separated by the `+3` offset, and the two diagonals occupy distinct slots (`i == j` versus `i + j == 2`).

## Complexity

- **Time:** `O(n)` - at most five iterations for `n <= 9`.
- **Space:** `O(1)` - eight counters.

## Edge cases

- Fewer than five moves: no line can be complete, so `"Pending"`.
- Nine moves with no winner: `"Draw"`.
- `B` wins: detected on an odd `k`, since B's moves sit at odd indices.
- A center move contributes to both diagonal counters at once.
- A row and a column can share an index value `i`; the `+3` offset keeps them apart.
- A win on the fifth move: the backward scan still visits all of the winner's marks.
