Same rolling ball, but now there is a hole: rolling onto it drops the ball, and among all shortest routes we must return the lexicographically smallest instruction string, or `"impossible"`. Because a roll can cover many cells, this is a weighted shortest path (weight = distance rolled), and a plain BFS over moves is wrong. The second trap is stopping at the first route that reaches the hole: it may not be the shortest, and among equal lengths it may not be lexicographically smallest.

## Approach

Run the same queue-based relaxation as The Maze II, carrying a path string:

- `dist` starts at infinity, `dist[ball] = 0`, and `path[ball] = ""`.
- Pop a cell and try the four directions, each with its instruction character.
- Roll while the next cell is in bounds, empty, and the ball is not already on the hole - the hole stops the roll immediately.
- If the new distance is smaller, or equal and the new string is lexicographically smaller, update both and enqueue the cell unless it is the hole.

Directions are ordered `u`, `d`, `l`, `r` in the loop, but the tie comparison - not the loop order - decides the lexicographic winner.

```text
dist = infinity, dist[ball] = 0
path[ball] = ""
q = [ball]
while q:
    i, j = pop q
    for (a, b, d) in [(-1,0,'u'), (1,0,'d'), (0,-1,'l'), (0,1,'r')]:
        x, y, k = i, j, dist[i][j]
        while in bounds and maze[x+a][y+b] == 0 and (x, y) != hole:
            x += a; y += b; k += 1
        cand = path[i][j] + d
        if k < dist[x][y] or (k == dist[x][y] and cand < path[x][y]):
            dist[x][y] = k
            path[x][y] = cand
            if (x, y) != hole:
                push q (x, y)
return path[hole] if path[hole] is set else "impossible"
```

Each label describes a real route, and every relaxation strictly improves the pair `(distance, instruction string)` lexicographically, so the process terminates. Suppose a shortest lexicographically minimal route to a stop cell were missed; take its first edge whose target label is not optimal. The source label is optimal, and the source was processed after its final update, so the edge would have improved the target - a contradiction. Hence optimal labels propagate along every optimal route, including into the hole, which is updated but never enqueued. Keeping the lexicographically smallest prefix per cell is safe at equal distance because any continuation appends the same suffix, and appending preserves lexicographic order; the hole's label is therefore the smallest shortest string.

## Complexity

- **Time:** $O(K \cdot ((m + n) + L))$ where $K$ is the number of pops and $L$ the longest instruction string - each pop rolls four ways, and each relaxation concatenates and compares strings. As with any label-correcting search, the worst case is the $O(VE)$ bound with $V = mn$ and $E = 4V$.
- **Space:** $O(mn \cdot L)$ for `dist` and the stored path at every cell, plus the queue.

## Edge cases

- The hole unreachable: `path[hole]` is unset and the answer is `"impossible"`.
- The ball would roll past the hole: impossible - the roll stops on it.
- Several shortest routes: the string comparison picks the lexicographic minimum (`"lul"` beats `"ul"` at equal length).
- The hole lies at a wall-adjacent cell: the roll stops there either way, and dropping is decided by position.
- Choosing the same direction twice: the ball is against a wall, so the roll is empty and the path only grows lexicographically, which never wins a comparison.
