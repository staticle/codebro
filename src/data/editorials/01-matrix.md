For every cell of a binary matrix, return its distance to the nearest `0`, where distance counts edge steps between cells. The matrix can have up to 10^4 cells and is guaranteed to contain at least one zero. The naive approach - BFS from each `1` - is `O((mn)^2)` in the worst case and is the trap; a single relaxation pass is also tempting but wrong, because a cell's nearest zero may lie up or left of it after a down/right pass.

## The key observation

This is a multi-source shortest-path problem on an unweighted grid: treat all zeros as sources at distance `0` and run one BFS. The first time BFS reaches a cell it has done so along a shortest path, so no per-cell search is needed.

## Approach

- Create `ans` filled with `-1` and a queue.
- For every cell containing `0`, set `ans[i][j] = 0` and enqueue it.
- While the queue is non-empty, pop `(i, j)` and look at its four neighbors. For each in-bounds neighbor still marked `-1`, set its distance to `ans[i][j] + 1` and enqueue it.
- Return `ans`; `-1` doubles as the visited marker, so every cell is enqueued once.

```text
ans = [-1] * m x n
q = empty queue
for i, j:
    if mat[i][j] == 0:
        ans[i][j] = 0
        q.push((i, j))

while q not empty:
    i, j = q.pop()
    for each neighbor (x, y) of (i, j):
        if in bounds and ans[x][y] == -1:
            ans[x][y] = ans[i][j] + 1
            q.push((x, y))
return ans
```

BFS processes cells in non-decreasing distance order: all sources at level `0`, then their unvisited neighbors at level `1`, and so on. A cell is assigned the first time it is reached, from a cell one level closer to some zero, so its value is the length of a shortest path to a zero - any shorter path would have reached it at an earlier level. Because edges are undirected and unit-weight, no later assignment can improve it, and marking at enqueue time (not dequeue) prevents duplicate enqueues and any longer overwrite.

## Complexity

- **Time:** `O(m n)` - each cell is enqueued once and each of its four edges inspected once.
- **Space:** `O(m n)` for the queue, which can hold most cells, plus the output matrix.

## Edge cases

- All zeros: every cell is a source, output is all zeros.
- A single zero in a corner: distances become Manhattan distances.
- One row or one column: neighbor bounds handle it without special cases.
- `1 x 1` matrix: it must be `0`, output `[[0]]`.
- Cells already `0` keep distance `0` even if they are adjacent to other zeros.
- Adjacent zeros and ones: the ones get `1`.
