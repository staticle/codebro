The grid contains empty cells, obstacles and portal letters. Moving to an adjacent cell costs one; stepping on a portal letter lets you jump for free to every other cell with that letter, and each letter may be used once. We need the minimum moves from `(0, 0)` to `(m-1, n-1)`. The naive trap is a plain BFS: zero-cost teleports break the level-by-level ordering, and expanding all cells of a letter every time one is touched can be quadratic when a letter fills the grid.

## The key observation

Edges have weight 0 (teleport) or 1 (move), so 0-1 BFS with a deque is the right shortest-path tool: relax zero-weight edges to the front and unit edges to the back. Also, each portal letter only needs to be expanded once - the first time any of its cells is popped it carries the group's minimum distance, and the free jump gives every other cell of the letter that same distance; later expansions can never improve it.

## Approach

Group portal cells by letter before the search. Keep a distance matrix and a deque seeded with `(0, 0)` at 0. Pop a cell: if it is the target, return its distance. If it is a letter still in the map, relax all cells of that letter to the current distance (push front) and erase the letter. Then relax the four neighbors with distance + 1 (push back). If the deque empties, return `-1`.

```text
g = { letter: [cells] }
dist = INF everywhere; dist[0][0] = 0
dq = deque([(0, 0)])

while dq is not empty:
    (i, j) = dq.pop_front()
    d = dist[i][j]
    if (i, j) == (m-1, n-1): return d
    c = matrix[i][j]
    if c is a letter and c in g:
        for (x, y) in g[c]:
            if d < dist[x][y]:
                dist[x][y] = d
                dq.push_front((x, y))
        delete g[c]
    for (x, y) in neighbors(i, j):
        if in bounds and matrix[x][y] != '#' and d + 1 < dist[x][y]:
            dist[x][y] = d + 1
            dq.push_back((x, y))
return -1
```

The 0-1 BFS invariant is that the deque always holds vertices with tentative distances `d` or `d + 1` and pops them in non-decreasing order, so a popped distance is final. Erasing a letter is safe because all its cells are mutually reachable at zero cost: expanding from the first popped cell assigns them all the group minimum, and any later attempt would be no smaller. Each cell is relaxed only on a strict improvement, so the distances are shortest, and the early return on the target is optimal.

## Complexity

- **Time:** `O(m n)` - every cell is popped once, its four edges examined once, and every portal group expanded once.
- **Space:** `O(m n)` for distances, the deque and the portal groups.

## Edge cases

- `1 x 1` grid: start is the target, answer 0.
- Start is a portal: the free jump happens before any move.
- Target is an obstacle: unreachable, `-1`.
- A letter appearing once: the teleport is a no-op.
- Teleport chains: landing on another letter's cell expands that letter too, which the algorithm handles naturally.
- No path at all: `-1`.
