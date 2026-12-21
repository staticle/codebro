A knight starts at `(0, 0)` on an infinite chessboard and must reach `[x, y]`, with `|x| + |y| <= 300`. Return the minimum number of moves. The naive traps are greedy movement toward the target - a knight often has to overshoot or travel sideways - and DFS without a visited set, which wanders forever on the infinite board. Restricting the board to the target rectangle is another trap: an optimal path may legitimately step outside it.

## Approach

Breadth-first search from the origin. The queue holds squares, a visited set prevents re-enqueuing, and the eight knight offsets generate neighbors. The search runs level by level: process the whole current queue, incrementing a step counter after each level, and return the counter as soon as the target is dequeued. Because every move costs one, the first time the target leaves the queue is its shortest distance.

```text
moves = [(-2,1), (-1,2), (1,2), (2,1), (2,-1), (1,-2), (-1,-2), (-2,-1)]
queue = [(0, 0)]
visited = {(0, 0)}
steps = 0
while queue not empty:
    for each (i, j) in the current level:
        if (i, j) == (x, y):
            return steps
        for (dx, dy) in moves:
            nxt = (i + dx, j + dy)
            if nxt not in visited:
                visited.add(nxt)
                queue.push(nxt)
    steps += 1
```

The board graph is unweighted and BFS visits squares in nondecreasing distance from the origin, so the first dequeue of the target is a shortest path - no shorter route can exist, since any such route's intermediate squares would have been explored earlier. Marking a square visited on first discovery is safe precisely because BFS discovers it at its minimum distance; revisiting could never improve it. The visited set also guarantees termination on the infinite board: only finitely many squares are reachable within the finite answer's radius, and the problem guarantees an answer exists.

## Complexity

- **Time:** `O(D^2)` - BFS explores every square within distance `D`, about a disk of radius `D`, and `D` is `O(|x| + |y|)`; each square has 8 edges. With the constraints this is a few tens of thousands of states.
- **Space:** `O(D^2)` for the queue and visited set.

## Edge cases

- `(0, 0)`: returned immediately with 0.
- `(2, 1)`: one move.
- `(1, 1)`: 2 - the knight must go around.
- `(1, 0)`: 3 - neither coordinate can be fixed in one move.
- Negative coordinates: the board is infinite, so no shifting is needed; the visited set keys on the raw pair.
- Symmetry could reduce the explored area, but the reference does not use it.
