Count all paths of strictly increasing values that start and end anywhere in the grid, moving to the four orthogonal neighbors, modulo `10^9 + 7`. The grid can hold `10^5` cells, and even a small grid has enough increasing paths to show the trap: enumerating every path is exponential in the number of cells. Because values must strictly increase, a path can never revisit a cell, so the movement graph is acyclic - and that is exactly what makes counting cheap.

## The key observation

Every path is counted exactly once by its starting cell, so it suffices to compute `f(i, j)`, the number of increasing paths that start at `(i, j)`. From `(i, j)` a path is either the single cell, or it steps first to a strictly greater neighbor and continues with any path starting there. The choices of first neighbor are disjoint, which gives a recurrence, and strict increase means the recursive calls cannot cycle, so memoization computes each cell once.

## Approach

- Keep a memo table for `f(i, j)`, initially empty.
- In `dfs(i, j)`: return the memoized value if present.
- Start with `ans = 1` - the path consisting of the cell alone.
- For each in-bounds neighbor `(x, y)` with `grid[x][y] > grid[i][j]`, add `dfs(x, y)` to `ans`, reducing modulo `10^9 + 7`.
- Store and return `ans`.
- The answer is the sum of `dfs(i, j)` over every cell, modulo `10^9 + 7`.

```text
mod = 10^9 + 7
memo = empty map

dfs(i, j):
    if (i, j) in memo:
        return memo[(i, j)]
    ans = 1
    for (x, y) in neighbors(i, j):
        if in bounds and grid[x][y] > grid[i][j]:
            ans = (ans + dfs(x, y)) mod
    memo[(i, j)] = ans
    return ans

total = 0
for i, j in grid:
    total = (total + dfs(i, j)) mod
return total
```

The invariant is that `dfs(i, j)` returns exactly the number of strictly increasing paths starting at `(i, j)`. The proof is by induction along the acyclic order induced by values: the length-1 path contributes 1, and each successor neighbor contributes all paths that begin with that step, with no path counted twice because a path of length at least two has a unique first step. Memoization stores that exact value. Summing over all starting cells partitions the set of increasing paths by their unique start, so the total is exact.

## Complexity

- **Time:** `O(m n)` - each cell is evaluated once and inspects four neighbors.
- **Space:** `O(m n)` for the memo table, plus up to `O(m n)` recursion depth in the worst case.

## Edge cases

- A `1 x 1` grid: one path, answer 1.
- Equal neighboring values: never counted, since the comparison is strict.
- A single row or column: the same recurrence with fewer neighbors.
- All values equal: every cell contributes only its length-1 path.
- Large values: only their relative order matters.
- The result is reduced modulo `10^9 + 7` at every addition.
