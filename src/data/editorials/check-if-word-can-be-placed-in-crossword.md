Given a board of lowercase letters, spaces and `'#'` blocks, decide whether `word` can be placed in a straight line horizontally or vertically, in either direction, without changing length: every cell under the word must be empty or match, and there must be no empty cell or letter immediately before or after the word along its axis. The naive trap is checking only the `k` cells the word would occupy - a word shorter than the surrounding slot would then be accepted even though it leaves empty cells adjacent to it. The second example is exactly that trap: its column run is longer than the word.

## The key observation

A placement always fills an entire maximal run of non-`'#'` cells, so the run must have length exactly `len(word)`. That gives an anchor test: start only at a cell whose predecessor along the placement direction is `'#'` or off the board, and require the successor after the last letter to be `'#'` or off the board too.

## Approach

- For every cell `(i, j)` and every direction `(a, b)` among `(0,1)`, `(0,-1)`, `(1,0)`, `(-1,0)`:
- Check the cell before the start, `(i-a, j-b)`; it must be out of bounds or `'#'`. Otherwise this direction cannot host the whole run and is skipped.
- Run `check(i, j, a, b)`.
- `check` first looks at `(i + a*k, j + b*k)`, the cell just past the word; if it is inside the board and not `'#'`, fail.
- Then walk the `k` cells: each must be inside the board and either `' '` or equal to the corresponding character of `word`.
- Return true as soon as any direction succeeds.

```text
check(i, j, a, b):
    x, y = i + a*k, j + b*k
    if in bounds(x, y) and board[x][y] != '#':
        return false
    for c in word:
        if out of bounds(i, j) or (board[i][j] != ' ' and board[i][j] != c):
            return false
        i, j = i + a, j + b
    return true

for each cell (i, j):
    for (a, b) in [(0,1), (0,-1), (1,0), (-1,0)]:
        if out of bounds(i - a, j - b) or board[i - a][j - b] == '#':
            if check(i, j, a, b):
                return true
return false
```

`check` accepts exactly when the `k` cells in direction `(a, b)` are in bounds, are each empty or matching, and the run ends right after them; the caller guarantees the run starts right before them. Together that says the word occupies precisely one maximal run, which is the definition of a legal placement. Every legal placement has such an anchor - its first cell, whose predecessor is a block or the border - and is discovered when that anchor is tried in its direction, so the enumeration is complete. A `'#'` under the word is rejected by the letter test, since `'#'` is neither `' '` nor a lowercase match.

## Complexity

- **Time:** `O(m * n * k)` worst case, with four directions and `k = len(word)` per cell.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = 1`: both the cell before and the cell after must be blocked or outside.
- A run longer than the word: rejected by the trailing check (or the leading one).
- `word` longer than any row or column: bounds checks fail.
- A board that is entirely `'#'`: no anchor passes the letter test.
- Reverse directions are covered by the four `(a, b)` choices, so right-to-left and bottom-to-top placements are found.
- Spaces on the board are wildcards; existing letters must match exactly.
