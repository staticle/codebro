The grid marks land with `0` and water with a positive number of fish. A fisher starts on any water cell, moves between 4-adjacent water cells, and catches everything in the cells he visits; return the maximum catch. The naive trap is a greedy walk - fish are collected once, so what matters is which connected region you enter, not the route - and a traversal that forgets to mark cells visits them repeatedly, or recurses forever.

## The key observation

From a starting cell you can reach exactly its 4-connected water component, and nothing outside it. The catch from any cell of a component is the same: the whole component's fish. So the answer is the maximum component sum, or `0` if there is no water at all.

## Approach

Run a DFS that mutates the grid as its visited set: on entering `(i, j)` take `grid[i][j]`, set it to `0`, then recurse into in-bounds neighbors whose value is non-zero and add their results. Scan every cell; each non-zero one starts a traversal of its component, and the maximum over those sums is the answer.

```text
dfs(i, j):
    cnt = grid[i][j]
    grid[i][j] = 0
    for (x, y) in the four neighbors of (i, j):
        if in bounds and grid[x][y] > 0:
            cnt += dfs(x, y)
    return cnt

ans = 0
for i, j:
    if grid[i][j] > 0:
        ans = max(ans, dfs(i, j))
return ans
```

Every cell visited by `dfs(i, j)` is connected to `(i, j)` through water, and conversely every cell of the component is reached along a path, so the traversal covers exactly the component. Zeroing on entry means each cell contributes its fish exactly once - later calls, including ones from the outer scan, skip it. The returned sum is therefore the component's total, and taking the maximum over all components matches the best possible starting choice.

## Complexity

- **Time:** `O(m n)` - each cell is entered at most once, with four neighbor checks.
- **Space:** `O(m n)` for the recursion stack in the worst case (a single snake-like component).

## Edge cases

- All land: no traversal runs, answer `0`.
- Isolated water cell: its own component, answer at least its fish.
- One row or one column: neighbor bounds handle it without special cases.
- A component covering the whole grid: one DFS returns everything.
- Mutating the input grid is safe here - it is consumed, and the visited marking is the point.
