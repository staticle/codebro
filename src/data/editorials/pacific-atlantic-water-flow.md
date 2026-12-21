Water flows from a cell to its four neighbours when the neighbour's height is less than or equal, and border cells touch the oceans: the top and left edges touch the Pacific, the right and bottom edges the Atlantic. Return every cell from which water can reach both. The grid can be 200 x 200, which makes the naive approach - search from every cell to both oceans - `O((mn)^2)`. The other traps are using strict inequality (a flat plateau still drains, so equal heights must be allowed) and forgetting the corners, which touch both oceans.

## Approach

Reverse the flow. Instead of asking where water from a cell goes, start from the ocean borders and ask which cells could have fed them: a cell is reachable from the ocean if a neighbour is already reachable and the cell's height is greater than or equal to that neighbour's. That is a multi-source BFS (or DFS) with a visited grid per ocean:

- Seed `vis1` with the top row and left column (Pacific), `vis2` with the bottom row and right column (Atlantic).
- Expand each queue to neighbours inside the grid, not yet visited, with `height >= height of the current cell`.
- The answer is every cell where both grids are true.

```text
vis1 = vis2 = all false
q1 = top row + left column; q2 = bottom row + right column
mark q1 in vis1; mark q2 in vis2
bfs(q1, vis1); bfs(q2, vis2)
return [[i, j] for all cells if vis1[i][j] and vis2[i][j]]
```

The key lemma is that `vis[c]` is true exactly when some non-increasing path leads from `c` to that ocean. Forward: the BFS only steps to a neighbour with height at least the current one, so reversing the steps gives a path where heights never increase - precisely the flow rule. Backward: any non-increasing path from `c` to the ocean is traversed in reverse by the BFS from the ocean end, so `c` gets marked. The intersection gives cells that drain to both.

## Complexity

- **Time:** `O(m * n)` - each cell is enqueued at most once per ocean, with four neighbour checks.
- **Space:** `O(m * n)` - two visited grids and the queues.

## Edge cases

- `heights = [[1]]`: the only cell touches both oceans, returns `[[0, 0]]`.
- A single row: every cell touches the Pacific above and the Atlantic below, so all cells qualify.
- A single column: similarly, all cells qualify.
- All heights equal: every cell can drain everywhere, so every cell qualifies.
- A plateau next to a border: equal heights must be allowed, or the plateau is lost.
