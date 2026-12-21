The board contains straight-line battleships (`1 x k` or `k x 1`) of `'X'` cells, separated by at least one empty cell horizontally or vertically. Count them. The follow-up asks for one pass and `O(1)` extra memory without modifying the board, which rules out the natural flood fill with a visited set. The naive traps are counting every `'X'` (a ship of length 3 becomes 3), or marking visited cells by rewriting the board to `'.'`.

## Approach

Count only the head of each ship: a cell is a head when it is `'X'`, the cell above is not `'X'`, and the cell to the left is not `'X'`. Scan the board once:

```text
ans = 0
for i in rows:
    for j in cols:
        if board[i][j] == '.':
            continue
        if i > 0 and board[i-1][j] == 'X':
            continue
        if j > 0 and board[i][j-1] == 'X':
            continue
        ans += 1
return ans
```

Every ship has exactly one head, and no other `'X'` passes the test. For a horizontal ship, only its leftmost cell has no `'X'` to the left; for a vertical ship, only its topmost cell has none above; a `1 x 1` ship is its own head. A non-head cell always has a ship neighbour above or to the left, because ships are contiguous straight lines.

The no-adjacency guarantee makes the converse exact: a cell that passes the test cannot be a non-head of another ship, since that would put an `'X'` directly above or left of it belonging to a different ship, which the problem forbids. So heads and ships are in one-to-one correspondence and the counter is the answer.

## Complexity

- **Time:** `O(m * n)` - every cell is inspected once.
- **Space:** `O(1)` - one counter, no visited set, board untouched.

## Edge cases

- All `'.'`: returns `0`.
- A single `'X'`: returns `1`.
- One horizontal ship filling a row: the row contributes one head.
- One vertical ship filling a column: the column contributes one head.
- Several ships on the same row: each leftmost cell counts, since they are separated by at least one `'.'`.
