The grid is `n x n`, every cell is either a positive value or `-1` (blocked), and for each non-blocked cell we need the sum of values of non-blocked cells that cannot reach it; blocked cells contribute zero. With `n = 300` there are up to 90,000 cells, and running a flood fill from every cell is the naive trap - roughly `8 * 10^9` cell visits. Reachability is symmetric, so one flood fill per connected component is enough.

## The key observation

Cells connected by 4-directional moves form components. Fix a component `C` with `t` cells and total value `s`, and let `cnt` be the number of non-blocked cells, with total value `S`. A cell in `C` can reach exactly the cells of `C`, so its remoteness is `S - s`, the same for every cell in `C`.

Grouping the final sum by source instead: a source cell of value `v` in `C` is unreachable from exactly the `cnt - t` cells outside `C`, so it contributes `v * (cnt - t)`, and the whole component contributes `s * (cnt - t)`. The reference computes this second form, which needs only the component's sum and size.

## Approach

- Count `cnt`, the number of non-blocked cells.
- `dfs(i, j)` returns `(sum, size)` for the component containing `(i, j)`, marking cells visited by writing `0` (values are positive, so `0` is unambiguous).
- For each still-positive cell, flood fill its component, then add `(cnt - size) * sum` to the answer.
- Return the accumulated total.

```text
cnt = number of cells with grid[i][j] > 0
ans = 0

dfs(i, j) -> (sum, size):
    s, t = grid[i][j], 1
    grid[i][j] = 0                 # visited
    for each 4-neighbor (x, y):
        if in bounds and grid[x][y] > 0:
            s2, t2 = dfs(x, y)
            s += s2
            t += t2
    return s, t

for i, j:
    if grid[i][j] > 0:
        s, t = dfs(i, j)
        ans += (cnt - t) * s
return ans
```

The DFS visits exactly the cells reachable from its start through positive cells, so it returns the true size and sum of one component; marking visited on entry prevents overlap, so the components partition the non-blocked cells. For a component `C`, every source in `C` is unreachable from precisely the `cnt - t` targets outside `C`, hence the code adds exactly `C`'s share of the total. Components are independent, so the sum is the required answer. Equivalently each target in `C` has remoteness `S - s`; summing `t * (S - s)` over components gives the same total as summing `s * (cnt - t)`, since both equal `S * cnt - sum(s * t)`.

## Complexity

- **Time:** `O(n^2)` - each cell is visited once and checks four neighbors.
- **Space:** `O(n^2)` in the worst case for the DFS recursion stack (a snake-shaped component), plus the reused grid.

## Edge cases

- `[[1]]`: one component covering all cells, `cnt - t = 0`, answer `0`.
- All cells blocked: `cnt = 0` and no component is processed, answer `0`.
- A single connected component: `cnt - t = 0`, answer `0`.
- Fully isolated cells: each contributes `value * (cnt - 1)`.
- Large values: one remoteness can reach `9 * 10^10` and the answer up to `~8 * 10^15`, so accumulate in 64-bit.
- The input grid is mutated as the visited set, which is safe because each cell is consumed once.
