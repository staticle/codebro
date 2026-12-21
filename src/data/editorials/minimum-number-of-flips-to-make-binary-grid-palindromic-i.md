Flip cells of a binary grid so that either every row is palindromic or every column is. The grid can have $2 \cdot 10^5$ cells, so trying flip combinations is out, but the two goals are independent and each mirrored pair is independent too.

## The key observation

A row is a palindrome exactly when for every $j < n/2$, $grid[i][j] = grid[i][n-1-j]$; the middle column (when $n$ is odd) never matters. Each such pair costs 0 flips if equal and 1 if different, and pairs are disjoint, so the total for the row goal is just the number of unequal pairs. Columns are symmetric with $i < m/2$. The answer is the smaller of the two totals, since satisfying either goal is enough.

## Approach

Count unequal mirrored pairs once for rows and once for columns, then take the minimum.

```text
rows = 0
for i from 0 to m - 1:
    for j from 0 to n/2 - 1:
        if grid[i][j] != grid[i][n - 1 - j]:
            rows += 1

cols = 0
for j from 0 to n - 1:
    for i from 0 to m/2 - 1:
        if grid[i][j] != grid[m - 1 - i][j]:
            cols += 1

return min(rows, cols)
```

For the row goal, each unequal pair needs at least one flip and one flip suffices, while equal pairs need none; since pairs share no cells, summing gives the exact minimum. The column count follows identically. Any solution must satisfy one of the goals, so the minimum over the two exact costs is optimal.

## Complexity

- **Time:** $O(mn)$ - every cell is compared once per goal.
- **Space:** $O(1)$ extra.

## Edge cases

- A single row or a single column - the corresponding goal is already satisfied, answer 0.
- $n = 1$ or $m = 1$ - every row (or column) is trivially a palindrome.
- An already palindromic grid - answer 0.
- Odd dimensions - the middle row and column are ignored for the corresponding goal.
- `grid = [[1],[0]]` - both goals are trivial, answer 0.
