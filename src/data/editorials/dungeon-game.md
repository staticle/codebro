The knight starts in the top-left room with some positive health, may only move right or down, and must reach the princess in the bottom-right room without health ever dropping to 0 or below. Each room adds its value - orbs help, demons hurt - and the task is the minimum starting health that makes some path survivable. The trap is a forward greedy or a forward DP on maximum health: arriving somewhere with more health is not always better if the path already dipped dangerously low, and one number per cell cannot represent both the current health and the worst dip. Working backwards removes both problems.

## Approach

Let `dp[i][j]` be the minimum health needed on entry to room `(i, j)` to finish the dungeon alive. From `(i, j)` the knight goes to the cheaper of the two successors, so the health required just after this room is `min(dp[i+1][j], dp[i][j+1])`, and on entry it is that minus the room's value. Health must also be at least 1 to survive the room itself:

```text
dp[i][j] = max(1, min(dp[i+1][j], dp[i][j+1]) - dungeon[i][j])
```

The base cases are the cells just past the grid: `dp[m][n-1] = dp[m-1][n] = 1`, meaning one point of health suffices once the knight has left the grid, and every other out-of-grid cell is infinity so it never wins the `min`. Fill the table from bottom-right to top-left and return `dp[0][0]`.

```text
dp = (m+1) x (n+1) filled with inf
dp[m][n-1] = 1
dp[m-1][n] = 1
for i from m-1 down to 0:
    for j from n-1 down to 0:
        dp[i][j] = max(1, min(dp[i+1][j], dp[i][j+1]) - dungeon[i][j])
return dp[0][0]
```

Correctness follows by backward induction: assume both successors hold their true minimum requirements. A knight entering `(i, j)` with `h` health leaves it with `h + dungeon[i][j]` and can continue iff that is at least the requirement of the chosen successor; choosing the smaller requirement is optimal, and `h + dungeon[i][j] >= 1` is needed for the room itself. The smallest such `h` is exactly the formula, so `dp[0][0]` is the answer. The sentinel `1` on the cells past the grid lets the formula account for the princess room's own value correctly.

## Complexity

- **Time:** `O(mn)` - every cell once.
- **Space:** `O(mn)` - the table (a rolling row would make it `O(n)`).

## Edge cases

- `1 x 1` grid: `[[0]]` gives 1, `[[-5]]` gives 6.
- All rooms positive: the knight needs only 1.
- A negative first room: the answer includes its cost, since `dp[0][0]` subtracts it.
- A single row or column: the infinite sentinel leaves only the real successor.
- The princess's room negative: the entry requirement becomes `1 - dungeon`.
