You are given an `m x n` grid of walls `'W'`, enemies `'E'` and empty cells `'0'`, and may plant one bomb in an empty cell. The bomb kills every enemy in the same row and column until a wall stops it. Return the maximum number of enemies one bomb can kill. With `m, n <= 500`, scanning four directions from every empty cell is $O(mn(m+n))$ - up to 250 million cell visits - and repeats almost all of that work, because every empty cell in the same wall-bounded segment sees exactly the same enemies. The constraint that matters is that walls are the only thing bounding a blast, so the grid decomposes into independent row and column segments.

## Approach

Instead of answering each cell separately, accumulate the kill count for every cell in one matrix `g` with four sweeps:

- For each row, scan left to right with a counter `t`: reset `t` to 0 at a wall, increment it at an enemy, and add `t` to `g[i][j]`. Then scan right to left the same way.
- For each column, scan top to bottom and bottom to top, again adding `t` to `g[i][j]`.

Afterwards `g[i][j]` is the number of enemies visible from `(i, j)` in all four directions. The answer is the maximum `g[i][j]` over cells holding `'0'`, or 0 if there is no empty cell.

```text
g = m x n zeros
for each row i:
    t = 0
    for j = 0..n-1:   update t from grid[i][j]; g[i][j] += t
    t = 0
    for j = n-1..0:   update t from grid[i][j]; g[i][j] += t
for each column j:
    t = 0
    for i = 0..m-1:   update t from grid[i][j]; g[i][j] += t
    t = 0
    for i = m-1..0:   update t from grid[i][j]; g[i][j] += t
answer = max over cells with grid[i][j] == '0' of g[i][j], or 0
```

Here "update `t`" means: `t = 0` at a wall, `t += 1` at an enemy, unchanged at an empty cell.

In a sweep the invariant is that after processing a cell, `t` equals the number of enemies between that cell and the last wall seen. Resetting at a wall is exactly the blast stopping there. At an empty cell, the two directional row passes count the enemies on each side of it within its row segment once, so their sum is the whole segment; the column passes add the whole column segment. A bomb at an empty cell kills precisely those enemies, and every empty cell is considered, so the maximum is correct. At an enemy cell the two passes do count that enemy twice, which is harmless because only empty cells are queried.

## Complexity

- **Time:** `O(mn)` - four sweeps over the grid.
- **Space:** `O(mn)` for `g`; `O(n)` would suffice with rolling counters, but the full matrix keeps the four passes uniform.

## Edge cases

- No empty cell: the answer is 0 - there is nowhere to plant the bomb.
- No enemies: every candidate scores 0.
- A wall directly adjacent to the bomb: that direction contributes nothing, which the reset handles.
- A single row or column: the corresponding sweeps are single passes.
- Enemies on both sides of the bomb in one segment: both are counted, since the bomb kills in both directions.
- Enemies diagonally adjacent: never counted - the four sweeps keep rows and columns separate.
