# N-queens backtracking

**N-queens** places one queen per row so no two share a column or diagonal.
**Backtracking** tries candidates row by row and prunes the moment a placement
clashes: undo it and try the next column. The search tree is tiny compared to
brute force because whole subtrees are cut off early.

## Controls

- **Board size** — 1–8. Blank means `4`. Sizes 2 and 3 have no solution, and the
  trace says so rather than spinning.

## Demo walkthrough

The single **solve** operation ("Solve 4×4") plays the backtracking search in three
phases:

- **place** — put a queen in the current row at a safe column.
- **prune** — a clash with an earlier queen means this column is dead; move on.
- **backtrack** — when a row runs out of columns, remove the queen above and
  advance that row instead.

```text
row 0 → col 1
row 1 → col 3
row 2 → col 2 clashes diagonally with (1,3) → try col 0
row 3 → col 2
solution: [1, 3, 0, 2]
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(n!) worst case |
| space | O(n) |

## Applications

The canonical backtracking template: constraint satisfaction, Sudoku solvers,
graph colouring and puzzle generation all prune the same way.