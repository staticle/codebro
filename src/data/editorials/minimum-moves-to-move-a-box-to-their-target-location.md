A warehouse grid contains a player `S`, one box `B`, one target `T`, free floor `.` and walls `#`. The player walks on floor without restriction, and can push the box by stepping into it from an adjacent cell, moving the box one cell in the same direction. We want the minimum number of pushes that brings the box onto the target, or -1. The naive traps are a plain BFS over box positions - which ignores whether the player can actually reach the side to push from - and a BFS on `(player, box)` that minimizes total moves instead of pushes. With at most $20 \times 20$ cells, the state space `(player, box)` has at most $160000$ entries.

## Approach

Run a 0-1 BFS over states `(player, box)` with distance equal to pushes used:

1. Locate `S` and `B`, and start the deque at `(S, B)` with distance 0.
2. Pop a state; if the box is on `T`, return its distance.
3. For each of the four directions, let the player's next cell be `p'`, which must be in bounds and not a wall.
4. If `p'` is the box's cell, this move is a push: the box goes to `b' = box + dir`, which must be in bounds and not a wall, and the state `(p', b')` must be unvisited. Enqueue it at the back with distance + 1.
5. Otherwise the player merely walks: if `(p', box)` is unvisited, enqueue it at the front with the same distance.

```text
q = deque([(S, B, 0)])
vis[S][B] = true
while q:
    (p, b, d) = q.popleft()
    if b is the target cell: return d
    for dir in four directions:
        p2 = p + dir
        if p2 out of bounds or wall: continue
        if p2 == b:
            b2 = b + dir
            if b2 out of bounds or wall or vis[p2][b2]: continue
            vis[p2][b2] = true
            q.append((p2, b2, d + 1))
        else if not vis[p2][b]:
            vis[p2][b] = true
            q.appendleft((p2, b, d))
return -1
```

Every legal play corresponds to a path in this graph whose push edges count exactly the pushes, and every graph path corresponds to a legal play: walk edges are player moves that avoid the box, and push edges require the player to stand on the box's cell before it moves, which is exactly the rule. The box only changes on push edges. A 0-1 BFS keeps the deque ordered by distance because weight-0 states go to the front and weight-1 states to the back, so the first time the box reaches `T` the distance is minimal. Because the player's position is part of the state, reachability of each pushing side is handled exactly, with no separate flood fill.

## Complexity

- **Time:** $O((mn)^2)$ - at most $(mn)^2$ states, each with four transitions.
- **Space:** $O((mn)^2)$ for the visited table (the reference uses a 2-D boolean array indexed by flattened player and box positions).

## Edge cases

- The box already on the target: returns 0.
- The player can never reach a side of the box: no push edge is generated and the search returns -1.
- Box or target walled in (the second example): -1.
- Pushing would move the box into a wall or off the grid: that direction is skipped.
- After each push the player stands where the box was, so the next push may come from a different side.
- Walking around the box costs nothing, so detours do not inflate the push count.
- The grid is guaranteed to contain exactly one `S`, `B` and `T`.
