Start anywhere in the first column and move right one column at a time - to the same row or an adjacent one - only onto strictly larger values; maximize the number of moves. The grid has at most `10^5` cells, so the naive trap, a DFS from every starting cell without memoization, is exponential. A second trap is tracking the starting cell: since every cell of column 0 is a legal start, a row in column `j` is reachable if *some* path reaches it, and nothing else needs to be remembered.

## Approach

Process columns left to right, keeping the set of rows reachable in the current column:

- Initialize with every row (any start is allowed).
- For each column `j`, build the set of rows `k` in column `j + 1` reachable from a reachable row `i` of column `j` with `grid[i][j] < grid[k][j+1]` and `|k - i| ≤ 1`.
- If the new set is empty, no further move is possible: return `j`.
- Otherwise continue; if column `n - 1` is reached, return `n - 1`.

```text
reachable = {0, 1, ..., m - 1}
for j in 0 .. n - 2:
    next = {}
    for i in reachable:
        for k in {i - 1, i, i + 1} with 0 <= k < m:
            if grid[i][j] < grid[k][j + 1]:
                next.add(k)
    if next is empty:
        return j
    reachable = next
return n - 1
```

Invariant: before iteration `j`, `reachable` is exactly the set of rows in column `j` that some valid path from a first-column start reaches in exactly `j` moves. The base case holds because every row of column 0 is a legal start. The transition enumerates exactly the legal moves out of those rows, so the invariant carries over. Hence the largest reachable column index is the maximum number of moves: the loop returns `j` as soon as column `j + 1` is unreachable, and `n - 1` if the last column is reached. Deduplicating rows is safe because only reachability matters, not which path achieved it.

## Complexity

- **Time:** `O(m · n)` - each column examines at most `3m` transitions.
- **Space:** `O(m)` for the two row sets.

## Edge cases

- No legal move from any start: returns `0` (the second example).
- Strict inequality: moving onto an equal value is forbidden.
- Boundary rows: `i = 0` has no row `-1`, and `i = m - 1` has no row `m`.
- A path may begin at any row of column 0, so all rows are initially reachable.
- Reaching the last column yields `n - 1` moves, the maximum possible.
- A row reachable by several paths is stored once.
