Two robots start at the top corners of a `rows x cols` grid and move down one row per step, each shifting by at most one column. Cells they pass through are emptied, so when both land on the same cell the cherries are counted only once. We want the maximum total. Enumerating paths is exponential, and greedy or sequential simulation fails because the robots compete for shared cells. The constraint that matters: both robots move in lockstep, so after every step they are on the same row.

## The key observation

A state is just `(row, col1, col2)`. With at most 70 rows and 70 columns that is under 350,000 states, each with only 9 predecessor combinations - a straightforward DP over rows.

## Approach

Let `f[i][j1][j2]` be the maximum cherries collected through row `i` with robots at columns `j1` and `j2`, or -1 if unreachable.

1. Initialize `f[0][0][cols-1] = grid[0][0] + grid[0][cols-1]`. The constraints guarantee `cols >= 2`, so the two start cells differ.
2. For each row `i` from 1, each `j1`, `j2`: the gain is `grid[i][j1] + grid[i][j2]` unless `j1 == j2`, in which case it is `grid[i][j1]`.
3. Try every previous pair `y1` in `{j1-1, j1, j1+1}` and `y2` in `{j2-1, j2, j2+1}` that is inside the grid and reachable; take the best `f[i-1][y1][y2] + gain`.
4. Return the maximum over the last row.

```text
f = rows x cols x cols filled with -1
f[0][0][cols-1] = grid[0][0] + grid[0][cols-1]
for i = 1 .. rows-1:
    for j1, j2 = 0 .. cols-1:
        gain = grid[i][j1] + (j1 == j2 ? 0 : grid[i][j2])
        for y1 in j1-1 .. j1+1:
            for y2 in j2-1 .. j2+1:
                if 0 <= y1, y2 < cols and f[i-1][y1][y2] != -1:
                    f[i][j1][j2] = max(f[i][j1][j2], f[i-1][y1][y2] + gain)
return max over f[rows-1][j1][j2]
```

By induction `f[i][j1][j2]` is the best total for both robots ending row `i` at those columns. Any pair of legal paths reaching that state passed through some legal predecessor pair on row `i-1`, and the row-`i` gain depends only on the two landing columns, so maximizing over all nine predecessors is exhaustive. Unreachable states stay -1, which is safe because cherries are nonnegative and every reachable state scores at least 0. Since both robots must finish on the bottom row, the maximum there is the answer.

## Complexity

- **Time:** $O(rows \cdot cols^2)$ - nine transitions per state.
- **Space:** $O(rows \cdot cols^2)$; keeping only the previous row reduces it to $O(cols^2)$.

## Edge cases

- All-zero grid: every reachable state is 0, and the -1 sentinel still distinguishes reachable from not.
- Robots may cross or swap positions; only landing on the same cell matters for double counting.
- `cols == 1` (outside the constraints) would make the two start cells identical and the base case double count.
- A robot at column 0 or `cols-1` simply has fewer legal moves, handled by the bounds check.
