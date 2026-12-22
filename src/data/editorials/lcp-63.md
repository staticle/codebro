Marbles are launched into empty cells on the border (corners excluded) perpendicular to that border, and each may travel at most `num` steps while `W`/`E` turners rotate its direction and `O` holes swallow it. Since the launch set is only the border ring - roughly $2(m+n)$ cells - the reference simply simulates every legal launch, step by step, and keeps the ones that end in a hole. The board is up to $1000 \times 1000$ and `num` up to $10^6$, so the simulation must stop at the step budget and must reject a marble that leaves the board.

## Approach

- Encode directions as `0: right, 1: down, 2: left, 3: up` with row/column deltas.
- For each non-corner border cell that is `.`, launch inward: left edge `right`, right edge `left`, top edge `down`, bottom edge `up`.
- `check(i, j, d)` simulates: while the current cell is not `O`, stop at `0` remaining steps, rotate on `W` with `d = (d + 3) % 4` or on `E` with `d = (d + 1) % 4`, step, reject if out of bounds, and decrement the budget.
- Collect `[i, j]` for every launch whose simulation reaches a hole.

```text
check(i, j, d):
    k = num
    while plate[i][j] != 'O':
        if k == 0: return false
        if plate[i][j] == 'W': d = (d + 3) % 4
        elif plate[i][j] == 'E': d = (d + 1) % 4
        i += dr[d]; j += dc[d]
        if (i, j) outside board: return false
        k -= 1
    return true

for each non-corner border cell [i, j] with plate[i][j] == '.':
    if check(i, j, inward direction): answer.append([i, j])
```

The simulation follows the statement's rules literally: the direction changes only on turners, the budget is spent only on actual moves, and both a hole and the board edge are terminal. Because the marble's motion is deterministic, a launch ends in a hole exactly when the simulated path does, so the answer list is exact. A path that revisits a `(cell, direction)` pair is periodic and can never reach a hole; it simply exhausts the budget and is rejected, so the step cap is a sound stopping rule.

## Complexity

- **Time:** `O(P · L)` where `P` is the number of border launches and `L ≤ num` the steps simulated; each launch is independent.
- **Space:** `O(1)` beyond the output - the board is read-only.

## Edge cases

- A one-row or one-column board: there are no non-corner border cells, answer `[]`.
- Launch cells must be empty - a turner or hole on the border is skipped.
- A marble leaving the board while still moving outward is rejected.
- Holes adjacent to the border: one step may be enough.
- Turners forming a loop: rejected by the budget.
- Several holes: the first one reached stops the marble.
