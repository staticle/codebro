A ball dropped into column `j` of a grid of diagonal boards slides one row down and one column left or right - or gets stuck. The naive trap is to model this with geometry or to assume the ball always slides: a board pointing into a wall, or two boards forming a `V`, stops the ball, and forgetting those checks yields wrong columns. What matters is that a ball's state is just `(row, column)` and the transition is fully local - the board under it and its horizontal neighbor.

## Approach

For each starting column, run a recursive walk from `(0, j)`:

- If the row equals `m`, the ball fell out - return the current column.
- If the board is `-1` and the column is 0, it is pushed into the left wall - stuck.
- If the board is `1` and the column is `n-1`, it is pushed into the right wall - stuck.
- If the board is `1` but the right neighbor is `-1`, the two boards form a `V` - stuck.
- If the board is `-1` but the left neighbor is `1`, likewise a `V` - stuck.
- Otherwise continue at `(row+1, j+1)` for a `1` board or `(row+1, j-1)` for `-1`.

```text
findBall(grid):
    m, n = dimensions
    dfs(i, j):
        if i == m: return j
        if j == 0 and grid[i][j] == -1: return -1
        if j == n-1 and grid[i][j] == 1: return -1
        if grid[i][j] == 1 and grid[i][j+1] == -1: return -1
        if grid[i][j] == -1 and grid[i][j-1] == 1: return -1
        if grid[i][j] == 1: return dfs(i+1, j+1)
        return dfs(i+1, j-1)
    return [dfs(0, j) for j in 0..n-1]
```

By induction on the row: the ball enters row `i` at column `j`; a `1` board sends it to `j+1` and a `-1` board to `j-1`, and the four guards are exactly the conditions under which that move is impossible - off the grid or into the open side of a neighboring opposite board. So `dfs` follows the unique physical path, and when the row reaches `m` the column is exactly where the ball exits. Each starting column is independent, hence the array comprehension.

## Complexity

- **Time:** `O(m * n)` - `n` balls, each taking at most `m` steps.
- **Space:** `O(m)` recursion depth per ball (the answer array is `O(n)`).

## Edge cases

- `n = 1`: both wall guards apply - a ball can never move sideways - so the answer is `[-1]` for any board.
- `m = 1`: the ball either exits immediately or is stuck in the single row.
- All boards `1`: every ball drifts right, and columns near the right wall get stuck.
- A `V` anywhere along the path stops the ball even if the rest of the grid would have been fine.
- A ball can exit through a different column than it entered - or be stuck already in row 0.
