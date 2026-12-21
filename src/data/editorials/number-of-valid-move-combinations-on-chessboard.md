Up to four pieces (rooks, queens, bishops) each pick a destination on an 8x8 board and glide there one square per second; a combination is invalid if two pieces ever occupy the same square at the same time; count the valid ones. Pieces do not block each other - only simultaneous occupancy matters - and two adjacent pieces may swap squares in one second since they never share a square. Checking only final positions misses mid-path collisions, and treating any crossing as a collision overcounts invalid combinations.

## Approach

Enumerate every trajectory with a DFS over pieces, checking each candidate against the already-fixed ones:

- A trajectory is either staying put (time 0) or moving in one of the piece's directions and stopping at any square along the ray, arriving at time equal to the distance.
- Record `dist[i][x][y]`, the second at which piece `i` occupies `(x, y)` on its path (`-1` elsewhere), and `end[i] = (x, y, t)`, its stopping square and arrival time.
- While extending piece `i`, test each square `(x, y)` it visits at second `t` against every `j < i`: reject if `dist[j][x][y] == t` (same square, same second) or if `j` already stopped there.
- At the stopping square also reject if an earlier piece is there at `t` or later, since `i` remains parked.
- Recurse on the next piece; a full assignment of `n` trajectories is one valid combination.

```text
dfs(i):
    if i == n: ans += 1; return
    (x, y) = start of piece i
    dist[i][x][y] = 0; end[i] = (x, y, 0)
    if stop-ok(i, x, y, 0): dfs(i + 1)          # staying is one option
    for each direction (dx, dy) of piece i:
        clear dist[i]; dist[i][x][y] = 0
        (nx, ny, t) = (x + dx, y + dy, 1)
        while in board and pass-ok(i, nx, ny, t):
            dist[i][nx][ny] = t
            end[i] = (nx, ny, t)
            if stop-ok(i, nx, ny, t): dfs(i + 1)  # stop here
            (nx, ny, t) += (dx, dy, 1)            # or keep going

pass-ok(i, x, y, t): for all j < i:
    dist[j][x][y] != t and not (end[j] == (x, y) and end-time[j] <= t)
stop-ok(i, x, y, t): for all j < i: dist[j][x][y] < t
```

The invariant is that when `dfs(i)` runs, pieces `0 .. i-1` have fixed trajectories with no collision among them. Each candidate is compared with all of them at every square it occupies at every second, so a surviving extension preserves the invariant, and at `i == n` the combination is valid by construction. Conversely, every valid combination is a tuple of trajectories enumerated exactly once - a destination other than the start determines its direction, and staying is a separate case - and no check rejects it because it has no collision. The count is therefore exact.

## Complexity

- **Time:** exponential in `n`: `O(T^n * n)` with `T <= 57` trajectories per piece (`29` for a rook or bishop), at most a few million checks for `n <= 4`.
- **Space:** `O(n)` recursion plus the `n x 8 x 8` occupancy tables.

## Edge cases

- `n = 1`: the answer is the number of reachable squares - 15 for a rook or 22 for a queen at a corner, 12 for the bishop in the example.
- Adjacent pieces swapping squares in one second is valid.
- Two pieces arriving at the same square at the same second is invalid.
- A piece passing through a square where another has already stopped is invalid.
- Staying put is always allowed, since starting positions are distinct.
