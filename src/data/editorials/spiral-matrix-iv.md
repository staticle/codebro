We must fill an `m x n` matrix with the values of a linked list in clockwise spiral order starting at the top-left, then pad any leftover cells with `-1`. The matrix has at most `10^5` cells even though `m` and `n` can each reach `10^5`, so allocating the full grid is fine, but the walk itself must respect both the bounds and the cells already written. The naive trap is keeping four shrinking boundaries and four separate loops: an off-by-one in any of them duplicates or skips a cell, and a single row or column needs its own special handling. The reference avoids all of that by letting the grid record where the walk has already been.

## The key observation

At every step the next spiral cell is simply the first in-bounds, not-yet-filled cell in the current direction, turning right (clockwise) whenever that direction is blocked. Since placed cells are never `-1` (node values are non-negative), the initialized matrix doubles as the visited set, and no boundary variables are needed at all.

## Approach

- Allocate `ans` as `m x n` and fill it with `-1`.
- Keep a position `(i, j)` and a direction index `k` into `dirs = {0, 1, 0, -1, 0}`; direction `k` moves by `(dirs[k], dirs[k+1])`, starting with `k = 0` (right).
- Write the current list value at `(i, j)` and advance `head`.
- If `head` is now null, stop.
- Otherwise try to step: while the candidate cell is out of bounds or already filled, turn `k = (k + 1) % 4`; then move there.
- Return `ans` once the list is exhausted.

```text
ans = m x n matrix filled with -1
i = 0, j = 0, k = 0
dirs = [0, 1, 0, -1, 0]

while head is not null:
    ans[i][j] = head.val
    head = head.next
    if head is null:
        break
    loop:
        x = i + dirs[k]
        y = j + dirs[k + 1]
        if 0 <= x < m and 0 <= y < n and ans[x][y] == -1:
            i, j = x, y
            break
        k = (k + 1) % 4

return ans
```

Before each placement, `(i, j)` is the next cell of the clockwise spiral and the filled cells are exactly the spiral prefix. The direction loop advances to the first in-bounds, unfilled neighbor in clockwise order, which is precisely the next spiral cell; if no such neighbor exists the spiral is complete, and the constraints guarantee the list cannot outlive the grid. Values are taken from the list head in order, so the `k`-th placement is the `k`-th list value, and every cell never reached keeps its `-1` padding.

## Complexity

- **Time:** `O(m n)` - each cell is filled once and each step checks at most four directions.
- **Space:** `O(m n)` for the returned matrix; the walk itself uses `O(1)` extra state.

## Edge cases

- `1 x 1` grid: the single value is written and the rest is irrelevant.
- A single row or column: the walk moves straight, then turns without writing duplicates.
- List shorter than the grid: remaining cells stay `-1`.
- List exactly as long as the grid: the last placement ends the walk.
- `m` or `n` equal to `10^5` with a small product: allocation is bounded by `m * n`, not by either dimension.
