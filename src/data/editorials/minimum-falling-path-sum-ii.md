Choose exactly one cell from each row of an `n x n` grid so that consecutive choices are in different columns, and minimize the total. With `n <= 200` and values as low as `-99`, the naive trap is greedily taking the smallest cell of each row: the cheapest cell now may force an expensive shift next row, and negative values make greedy even less trustworthy. Enumerating paths is `n^n`, also hopeless. The structure that saves the day is that the constraint only links adjacent rows, so a row-by-row DP suffices.

## Approach

1. Let `f[j]` be the minimum sum of a valid path that ends in column `j` of the previous row. Before any row, `f[j] = 0` for all `j`, since an empty path has sum `0` and imposes no column restriction.
2. For each row, build `g[i] = row[i] + min(f[j])` over all `j != i`. For `n = 1` there is no other column, so the minimum over an empty set is taken as `0` (the Python `default=0`, the C++ `infinity` guard).
3. Replace `f` with `g` and continue.
4. After the last row, return `min(f)` - the best sum over all possible ending columns.

```text
f = [0] * n
for row in grid:
    g = row.copy()
    for i in range(n):
        best = min(f[j] for j in range(n) if j != i), or 0 if n == 1
        g[i] += best
    f = g
return min(f)
```

The invariant is that `f[j]` is the minimum total over all valid choices in the rows processed so far that end at column `j`. The base case holds trivially. For each new row, any valid path ending at `i` came from some column `j != i` in the previous row, and the cheapest way to arrive from `j` is an optimal path ending there plus `row[i]`; minimizing over `j` considers every possibility. Since a path's cost decomposes as the sum of independent row choices with only the adjacency constraint, no better continuation is missed. Taking the minimum at the end selects the best final column.

## Complexity

- **Time:** `O(n^3)` - `n` rows, `n` columns, and an `O(n)` scan for the best previous column per cell. At `n = 200` that is about eight million operations, well within limits.
- **Space:** `O(n)` - two row-sized DP arrays; the grid is not copied.

## Edge cases

- `n = 1`: the only path is the single cell, and the empty-minimum fallback prevents adding infinity.
- Negative values: the DP minimizes, so all-negative grids simply produce a negative answer; initializing `f` to zeros is correct because it represents the empty path, not a sentinel.
- Ties for the row minimum: every cell still excludes only its own column, so a tie is handled naturally.
- All rows identical: each row must shift away from the previous column, and the DP explores those shifts rather than repeating the same column.
- A single row: the answer is that row's minimum, since no shift constraint applies.
- A greedy choice of the smallest entry per row can be strictly worse than the optimum, which is exactly why the DP is needed.
