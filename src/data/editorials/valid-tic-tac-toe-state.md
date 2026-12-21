Given a 3x3 board of `'X'`, `'O'` and spaces, decide whether it can occur during a legal tic-tac-toe game: `X` moves first, players alternate into empty cells, and the game stops as soon as someone completes a row, column or diagonal - or when the board is full.

The naive traps are checking only one thing. Counting marks alone accepts boards where the loser has already won; checking wins alone accepts boards with impossible mark counts. A full search over move orders is unnecessary: the final position carries all the information.

## The key observation

Two independent facts characterize reachability. First, alternation pins the counts: either `x == o` (O just moved) or `x == o + 1` (X just moved). Second, the game ends at a win, so if a player has a winning line, that player must have made the last move. Putting the two together also rules out both players winning, since that would require `x == o + 1` and `x == o` at once.

## Approach

1. Count `X` and `O`.
2. Reject unless `x == o` or `x == o + 1`.
3. If `X` has a winning line, require `x == o + 1`.
4. If `O` has a winning line, require `x == o`.
5. Otherwise accept.

The `win(c)` check is a direct scan of the three rows, three columns and two diagonals for `c`.

```text
x = count('X'), o = count('O')

if x != o and x - 1 != o: return false
if win('X') and x - 1 != o: return false
if win('O') and x != o: return false
return true
```

Necessity is clear: legal play alternates, and no move is possible after a win, so a winner must own the last move. Sufficiency is the interesting direction. If nobody has a line, any alternating ordering of the marks is a legal game, because a line formed early would still be present in the final board - marks never disappear. If `X` wins with `x == o + 1`, put a cell shared by all of `X`'s winning lines last - two disjoint lines would need six `X`s, but there are at most five - so no line is complete before the final move. The `O` case is symmetric. Hence the conditions are also sufficient.

## Complexity

- **Time:** $O(1)$ - at most 9 cells and 8 lines are examined, a constant amount of work.
- **Space:** $O(1)$ - two counters.

## Edge cases

- Empty board: `x == o == 0`, no winner, accepted.
- Board with `O` but no `X`: counts fail, rejected.
- `X` has a line but `x == o`: O moved after X won, rejected.
- `O` has a line but `x == o + 1`: X moved after O won, rejected.
- Both have lines: impossible under the count checks, rejected.
- Full board with no line: a draw, accepted when counts are 5 and 4.
- Nine `X`s: counts fail.
