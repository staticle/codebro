A board of candy types has to be brought to a stable state: every horizontal or vertical run of three or more equal candies is crushed simultaneously, the remaining candies fall to the bottom of their columns, and the process repeats until nothing can be crushed. Zeroes are empty cells, and values go up to 2000. The naive trap is to crush runs one at a time while scanning: mutating the board mid-pass shifts cells the scan has not reached yet, and overlapping runs - a row crossing a column, a T-shape - are missed or counted twice. The fix is to mark everything that should die in one pass and only then drop.

## Approach

Repeat until a pass marks nothing:

- Mark horizontal runs: for each row and each `j >= 2`, if the three cells are non-zero and equal in absolute value, set all three to the negative of that value and set a `run` flag.
- Mark vertical runs the same way over columns.
- Compare with `abs`, so a candy already marked by a horizontal run still counts as part of a vertical run, and require non-zero so empty cells never form a run.
- If anything was marked, apply gravity to every column; otherwise return the board.

Gravity for one column: a write pointer `k` starts at the bottom row and a read pointer walks upward; every positive (unmarked) candy is written to `k` and `k` moves up, preserving the order of survivors. Whatever remains above `k` becomes zero. Marked cells are negative and empty cells are zero, so both are skipped by the `> 0` test.

```text
run = true
while run:
    run = false
    for each row i, j from 2:
        if board[i][j] and abs(board[i][j]) == abs(board[i][j-1]) == abs(board[i][j-2]):
            mark the three cells negative; run = true
    for each column j, i from 2:
        if board[i][j] and abs(board[i][j]) == abs(board[i-1][j]) == abs(board[i-2][j]):
            mark the three cells negative; run = true
    if run:
        for each column j:
            k = m - 1
            for i from m - 1 down to 0:
                if board[i][j] > 0:
                    board[k][j] = board[i][j]; k -= 1
            while k >= 0:
                board[k][j] = 0; k -= 1
```

Every triple is examined by the row or column scan, and `abs` makes the marking order irrelevant, so at the end of a pass each cell that belongs to some run is negative - exactly the set to crush. Gravity is stable: survivors keep their relative order and land on the lowest free cells, which is what a simultaneous drop does. Therefore one iteration is exactly one crush-then-drop round, and stopping when `run` is false means no triple is left - the stable state. Each continuing round crushes at least three candies, so the loop terminates.

## Complexity

- **Time:** $O((mn)^2)$ worst case - each round is $O(mn)$ and at most $O(mn)$ candies can be removed, three per round. At $50 \times 50$ this is small.
- **Space:** $O(1)$ extra - the board is marked and compacted in place.

## Edge cases

- A board with no runs is returned unchanged.
- Runs of four or more: overlapping triples all get marked, and the whole run falls.
- Cross and T shapes: a cell marked by a row still participates in a column via `abs`.
- Empty cells (zero) never match each other.
- Board fully cleared: all zeroes.
- Equal values separated by an empty cell are not a run.
