We need a knight's tour: a sequence of legal knight moves starting at `(r, c)` that visits every cell of an `m x n` board exactly once, returned as a board whose entries are visit indices (`0` at the start). Since `m, n <= 5`, there are at most 25 cells, and the inputs guarantee that at least one tour exists. The constraint that matters is "exactly once": the search must remember visited cells and must be able to undo a move. The naive trap is a greedy walk - always taking the first legal move, or even a sensible-looking heuristic - without backtracking: on these small boards a greedy walk routinely strands unvisited cells with no legal continuation. Another trap is forgetting that the starting cell already counts as visited and overwriting its `0`.

## Approach

The reference solution is depth-first search with backtracking. Fill the board `g` with `-1` (unvisited), set `g[r][c] = 0`, and define `dfs(i, j)`:

- If `g[i][j] == m * n - 1`, every cell has been visited, so set `ok = true` and return.
- Otherwise try all eight knight offsets. For each `(x, y)` that stays on the board and is unvisited, write `g[x][y] = g[i][j] + 1`, recurse, and if `ok` return immediately; otherwise restore `g[x][y] = -1` and try the next move.

```text
g = m x n grid filled with -1
g[r][c] = 0
ok = false

dfs(i, j):
    if g[i][j] == m*n - 1:
        ok = true
        return
    for each of the 8 knight moves (di, dj):
        x, y = i + di, j + dj
        if 0 <= x < m and 0 <= y < n and g[x][y] == -1:
            g[x][y] = g[i][j] + 1
            dfs(x, y)
            if ok: return
            g[x][y] = -1

dfs(r, c)
return g
```

The invariant is that before each `dfs` call, the cells with `g >= 0` form a simple path of knight moves ending at `(i, j)`, their values are exactly `0, 1, ..., g[i][j]`, and everything else is `-1`. Assigning `g[i][j] + 1` to an unvisited neighbor extends the path by one step and preserves the invariant; restoring `-1` on failure restores it exactly. The base case fires only when the path has `m * n` cells, which on an `m * n` board means every cell is covered. Because the recursion tries every legal continuation of the current path, an induction on the remaining path length shows a tour is found whenever one extends the current prefix. The input guarantees one exists, so `ok` eventually becomes true and the recursion unwinds with the board filled.

No Warnsdorff-style heuristic is needed at this size, though it would prune the search considerably on larger boards.

## Complexity

- **Time:** $O(8^{mn})$ in the worst case - branching factor 8 and depth `m * n` - though the 25-cell cap and the guaranteed solution keep it fast in practice.
- **Space:** $O(mn)$ for the board plus $O(mn)$ recursion depth.

## Edge cases

- `1 x 1` board: the start is already the last index, so `dfs` returns immediately with `[[0]]`.
- `1 x n` or `n x 1` with more than one cell: a knight cannot move at all, so no tour exists; the solvability guarantee excludes such inputs.
- Starting in a corner: fewer opening moves, but backtracking explores them all.
- A branch that dead-ends: the restore step must run, or later branches see phantom visits.
- All values in the returned board are distinct and range over `0 .. m*n-1`.
