Given an `m x n` grid of non-negative integers, find a path from `(0, 0)` to `(m - 1, n - 1)` moving in the four cardinal directions that maximizes its score, where the score of a path is the smallest value on it. This is the maximum-bottleneck (widest) path problem on a grid.

The naive traps are enumerating paths (exponential) and greedy walking (always step to the largest neighbour), which can enter a high-value pocket and be forced through a low exit. Binary searching a threshold and testing connectivity with BFS works, but the reference solution avoids the search: it sorts cells by value and grows connected regions from the highest values downwards, stopping the moment the start and the end fall into the same region.

## The key observation

For any threshold $v$, the cells with value at least $v$ form a subgraph, and a path with score at least $v$ exists exactly when start and end are connected inside it. As $v$ decreases, cells are only added, so connectivity is monotone - ideal for disjoint-set union.

## Approach

1. Put every cell `(value, i, j)` in a list and sort it by value descending.
2. Create a DSU over the `m * n` cells and an `active` grid, initially all false.
3. Walk the sorted list from the largest value down. Before activating a cell, stop if `find(0) == find(m*n - 1)`.
4. Otherwise record the cell's value as the answer so far, mark the cell active, and union it with every active 4-neighbour.
5. Return the last recorded value.

```text
maximumMinimumPath(grid):
    m, n = dimensions of grid
    parent = [0 .. m*n - 1]
    cells = [(grid[i][j], i, j) for all i, j] sorted by value descending
    active = all false
    ans = 0
    for (v, i, j) in cells:
        if find(0) == find(m*n - 1): break
        ans = v
        active[i][j] = true
        for each in-bounds neighbour (x, y):
            if active[x][y]:
                union(i*n + j, x*n + y)
    return ans
```

After each iteration the DSU components are exactly the connected regions of active cells: activating a cell and unioning it with active neighbours maintains that invariant. All active cells have value at least the current `v`, so when start and end become connected there is a path whose minimum is at least `v`, and `ans = v` is achievable. It is also optimal: a path with score greater than `v` would consist only of cells with value greater than `v`, all activated earlier, which would have connected start and end before this step. Equal values are harmless - the returned value is still the exact threshold.

## Complexity

- **Time:** $O(mn \log(mn) + mn\,\alpha(mn))$ - dominated by sorting all cells; each cell is activated and unioned once.
- **Space:** $O(mn)$ for the parent array, the active grid and the sorted cell list.

## Edge cases

- Repeated values - ties do not change the returned threshold.
- A single row or column - the path is forced, and the answer is the minimum along it.
- Zero-valued cells - they can be part of the answer (all values are non-negative).
- Start or end being the smallest cell - the bottleneck may be an endpoint.
- A $1 \times 1$ grid - start and end coincide, so the score is that cell's value; the loop exits immediately and the value must be returned directly.
