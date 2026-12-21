A two-cell snake starts horizontal at the top-left of an `n x n` grid and must finish horizontal at the bottom-right. It may move right, move down, or rotate when the cells it would occupy are free. Return the minimum number of moves, or `-1`. The naive trap is a BFS over single cells or a greedy path: the snake has a shape and an orientation, rotations change which cells it occupies, and a shortest path may rotate several times.

## The key observation

A state is fully determined by the first cell and the orientation. If the snake is horizontal, the second cell is `+1` in the row; if vertical, `+n` in flattened index. So there are at most `2n^2` states, and every move costs one - breadth-first search yields the shortest sequence.

## Approach

Queue states as `(first, second)` flattened indices and mark visited by `(first, orientation)`. From each state try: right (both cells `+1`) and down (both cells `+n`). If horizontal and the cells below are free, rotate clockwise to `(i, j), (i+1, j)`. If vertical and the cells to the right are free, rotate counterclockwise to `(i, j), (i, j+1)`. A move is accepted only when both destination cells are in bounds and empty. Process the queue level by level, incrementing the move counter per level; return it when the target `(n*n-2, n*n-1)` is dequeued, else `-1`.

```text
q = [(0, 1)]; visited = {(0, horizontal)}
moves = 0
while q:
    for each state in the current level:
        if state == (n*n-2, n*n-1): return moves
        try (i1, j1+1, i2, j2+1)   # right
        try (i1+1, j1, i2+1, j2)   # down
        if horizontal and grid[i1+1][j2] == 0:
            try (i1, j1, i1+1, j1)  # rotate clockwise
        if vertical and grid[i2][j1+1] == 0:
            try (i1, j1, i1, j1+1)  # rotate counterclockwise
    moves += 1
return -1
```

BFS visits states in nondecreasing distance, so the first time the target leaves the queue its move count is minimal. Every legal move is generated with the right emptiness checks: the destination check covers the cells the snake will occupy, and the extra check covers the other cell swept during a rotation. Keying visited on `(first, orientation)` is sound because the second cell is determined by those two, so no state is explored twice.

## Complexity

- **Time:** `O(n^2)` - at most `2n^2` states, each with a constant number of moves.
- **Space:** `O(n^2)` for the queue and visited set.

## Edge cases

- `n = 2`: tiny state space, but the target may still require a rotation.
- Blocked corridor or goal: returns `-1`.
- The start is guaranteed empty and horizontal.
- Tight corridors where a rotation's swept cell is blocked: the extra check rejects it.
- The snake never moves up or left; the move set encodes that, so no illegal move is generated.
