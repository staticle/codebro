This is a shortest-path problem where the position alone is not the state. Keys are permanent and locks are barriers, so arriving at a cell holding more keys is strictly better than arriving with fewer. BFS over `(row, column)` only is the naive trap: marking cells visited once loses routes that must cross the same cell again after picking up a key, while allowing unlimited revisits without tracking keys turns the search into a tangle of cycles. The key count is at most 6, so the collected set fits in a 6-bit mask and the full state space is at most `30 * 30 * 64`.

## Approach

Find the start `@` and count the keys `k`; the goal mask is `(1 << k) - 1`. Run a BFS whose state is `(i, j, mask)`, where bit `d` of `mask` means key `'a' + d` has been collected, and whose distance is the number of moves. Process the queue level by level.

```text
find start (si, sj)
k = number of lowercase letters
full = (1 << k) - 1
q = [(si, sj, 0)]
seen = {(si, sj, 0)}
steps = 0

while q is not empty:
    for each state in the current level:
        (i, j, mask) = pop
        if mask == full: return steps
        for (dx, dy) in [(-1,0),(1,0),(0,-1),(0,1)]:
            x, y = i + dx, j + dy
            if outside the grid: continue
            c = grid[x][y]
            if c == '#': continue
            if c is uppercase and mask lacks bit (c - 'A'): continue
            nmask = mask
            if c is lowercase: nmask |= 1 << (c - 'a')
            if (x, y, nmask) not in seen:
                seen.add((x, y, nmask))
                q.push((x, y, nmask))
    steps += 1

return -1
```

Level-by-level processing makes `steps` the exact move count of every state in the current level, so returning when a full mask is dequeued gives the shortest distance to that state.

The state records everything that can affect the future: where the walker is and which locks it can pass. Two walks with the same state are interchangeable, so discarding a later arrival is safe - BFS already reached it with no more moves. The mask only grows, and a lock is entered only when its bit is set, so every accepted move is legal. Keys are picked up automatically by stepping on them, which is exactly the problem's rule. If the queue empties without reaching `full`, some key is unreachable behind walls or behind a lock whose key is itself unreachable, and `-1` is correct.

## Complexity

- **Time:** `O(m * n * 2^k)` - each state is enqueued once and has four transitions; `k <= 6`.
- **Space:** `O(m * n * 2^k)` for the visited set and the queue.

## Edge cases

- The start cell `@` is neither a key nor a lock.
- A key sealed behind walls: returns `-1`.
- A lock met before its key: that state is rejected, but the cell can be entered later with the key.
- All keys collected on the final move: the dequeue check returns that level's distance.
- Single-row or single-column grids follow the same bounds logic.
