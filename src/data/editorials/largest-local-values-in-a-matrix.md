For an $n \times n$ matrix, produce the $(n-2) \times (n-2)$ matrix whose entry $(i, j)$ is the maximum of the $3 \times 3$ block centred at $(i+1, j+1)$ - that is, the block with top-left corner $(i, j)$. With $n \le 100$ there are fewer than $10^4$ windows of nine cells each, so the straightforward scan is the intended solution. The only real trap is an off-by-one: the output cell indexes the window's top-left corner, not its centre.

## Approach

Allocate an $(n-2) \times (n-2)$ result. For each top-left corner `(i, j)` with `0 <= i, j < n-2`, scan the nine cells `grid[x][y]` for `x` in `[i, i+2]` and `y` in `[j, j+2]`, taking the maximum, and store it at `ans[i][j]`.

```text
ans = (n-2) x (n-2) zeros
for i in 0 .. n-3:
    for j in 0 .. n-3:
        for x in i .. i+2:
            for y in j .. j+2:
                ans[i][j] = max(ans[i][j], grid[x][y])
return ans
```

Every contiguous $3 \times 3$ block has exactly one top-left corner, and the loops enumerate each corner exactly once, scanning precisely that block's nine cells. So `ans[i][j]` is the maximum of its block by construction, and every output cell is filled because `i` and `j` range over all valid corners. Distinct corners give distinct output positions, so nothing is overwritten or double counted.

## Complexity

- **Time:** $O(n^2)$ - $(n-2)^2$ windows times 9 constant cells.
- **Space:** $O(n^2)$ for the output matrix.

## Edge cases

- `n = 3`: a single window, so the output is $1 \times 1$ and equals the maximum of the whole matrix.
- All values equal: every output entry is that value.
- The maximum of a window may sit in a corner of the window, not at its centre.
- `n = 100` stays well inside the limits.
- Values are positive, so initializing the result to 0 is safe.
