A server is a `1` in an `m x n` grid, and two servers communicate when they share a row or a column - not necessarily an edge, any distance along that line. We must count servers that have at least one partner, not the number of connected groups.

The naive trap is to run a BFS/DFS or union-find over servers: correct, but far more work than needed. A subtler trap is to count servers in rows or columns with more than one entry but to forget that a server alone in its row may still communicate through its column, and vice versa.

## The key observation

A server at `(i, j)` communicates if and only if its row contains another server or its column does. That is exactly `rowCount[i] > 1 or colCount[j] > 1`. So two passes over the grid decide everything: one to count servers per row and per column, one to count the servers satisfying the condition.

## Approach

First pass: for every cell, add `grid[i][j]` to `row[i]` and to `col[j]`. Second pass: add one to the answer when the cell holds a server and `row[i] > 1 or col[j] > 1`.

```text
row = [0] * m
col = [0] * n
for i in 0..m-1:
    for j in 0..n-1:
        row[i] += grid[i][j]
        col[j] += grid[i][j]

ans = 0
for i in 0..m-1:
    for j in 0..n-1:
        if grid[i][j] == 1 and (row[i] > 1 or col[j] > 1):
            ans += 1
return ans
```

After the first pass, `row[i]` is the number of servers in row `i` and `col[j]` the number in column `j`. For a server cell, `row[i] > 1` means at least one other server shares its row; `col[j] > 1` means at least one other shares its column. Either way there is a partner. If neither holds, the server is the only one in both its row and column, so nothing can reach it. The condition is therefore necessary and sufficient, each server is tested exactly once, and the answer counts exactly the communicating servers.

## Complexity

- **Time:** `O(m * n)` - two full passes with constant work per cell.
- **Space:** `O(m + n)` - one counter per row and per column.

## Edge cases

- A grid with a single server: both counts are `1`, answer `0`.
- `[[1,0],[0,1]]`: two isolated servers, answer `0`.
- `[[1,0],[1,1]]`: the shared column makes all three communicate, answer `3`.
- A single row or single column: every server communicates once there are at least two.
- Communication needs a direct partner, but inside any group of two or more every server has one, so whole groups are counted and isolated servers are not.
- Rectangular grids: the two counters are sized independently, so `m != n` needs no special handling.
