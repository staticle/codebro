Grid cells carry 4-bit masks of open sides; you may enter only at a boundary cell with an opening pointing outside, and every entered cell costs one step. With up to $10^5$ cells, the naive traps are a DFS (a visited set alone does not give shortest paths) or a single-source BFS from the target that assumes a particular entrance - each entrance has its own distance, so where you enter matters.

## The key observation

Every move has unit cost and all legal starting cells are known from the masks alone: a cell is an entrance if it lies on a boundary and the corresponding outward bit is set (top row bit 0, bottom row bit 2, left column bit 3, right column bit 1). That is a multi-source BFS where entering the grid already costs 1, so a source cell is at distance 1, not 0.

## Approach

- Use directions in bit order: `(-1, 0)`, `(0, 1)`, `(1, 0)`, `(0, -1)` for up, right, down, left.
- Seed a queue with every boundary cell whose outward bit is open; mark all seeds visited.
- Expand level by level, starting the step count at 1.
- When popping a cell, return the current count if it is the target.
- Otherwise, for each of the four bits set in its mask, push the in-bounds neighbor if unvisited, marking it when enqueued.
- If the queue drains without reaching the target, return `-1`.

```text
q = []
for each cell (i, j):
    if (i == 0 and up bit) or (i == m-1 and down bit)
       or (j == 0 and left bit) or (j == n-1 and right bit):
        vis[i][j] = true; q.push((i, j))
ans = 1
while q not empty:
    nq = []
    for (i, j) in q:
        if (i, j) == target: return ans
        for k in 0..3:
            if grid[i][j] has bit k:
                (x, y) = (i, j) + dirs[k]
                if in bounds and not vis[x][y]:
                    vis[x][y] = true; nq.push((x, y))
    q = nq; ans += 1
return -1
```

Invariant: a cell is enqueued with its true minimum step count. Seeds are exactly the cells reachable in one step, every edge costs one, and BFS expands in non-decreasing distance, so the first assignment is optimal and no later (longer) path can improve it; marking at enqueue time keeps each cell in exactly one layer. The target is tested when its layer is processed, so the first hit is the minimum. An empty queue means no path exists from any entrance, which is exactly when `-1` is correct.

## Complexity

- **Time:** `O(m n)` - each cell is enqueued once and each open side inspected once.
- **Space:** `O(m n)` for the queue and the visited matrix.

## Edge cases

- `1 x 1` grid with any open bit: the cell is an entrance and the target, answer 1.
- `1 x 1` grid with mask 0: no entrance, answer `-1`.
- Target itself an entrance: answer 1.
- No boundary opening at all: `-1` (second example).
- The target can be reached from inside even if its own outward side is closed.
- Shared sides agree by the constraints, so checking only the current cell's bit is enough.
