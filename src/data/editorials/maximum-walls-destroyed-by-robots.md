Robots sit at positions on a line, each with one bullet of limited range that can fire left or right; a bullet destroys every wall in its path but stops at the first robot it hits. Maximize the number of unique walls destroyed. Positions reach `10^9` with up to `10^5` robots and walls. The trap is greedily firing each robot toward whichever side has more walls in range: overlapping shots double-count shared walls, and adjacent robots block each other's bullets, so local choices interact.

## The key observation

After sorting robots by position, a robot's shot is only ever blocked by its immediate neighbours, so the whole problem becomes a chain: decide left/right for each robot in order, with the state reduced to one bit - which direction the robot to the right fired. Overlapping shots are never useful for the optimum (they destroy nothing new), so we may assume every bullet's wall set is disjoint from its neighbours' and simply count each shot's walls.

## Approach

The reference is a memoized DP over sorted robots. `dfs(i, j)` returns the best over robots `0..i`, where `j` records whether robot `i + 1` fires right:

- Robot `i` fires left: walls in `[max(pos_i - d_i, pos_{i-1} + 1), pos_i]`, clipped by the previous robot's body; recurse with `j = 0` (robot `i` fired left).
- Robot `i` fires right: walls in `[pos_i, min(pos_i + d_i, right)]`, where `right` is `pos_{i+1} - 1` if robot `i + 1` fired right (`j = 1`), or `pos_{i+1} - d_{i+1} - 1` if robot `i + 1` fired left (`j = 0`) - the bullet must not enter the neighbour's leftward shot zone. Recurse with `j = 1`.
- Take the max of the two branches; count walls per range with binary search over sorted walls; memoize on `(i, j)`.

```text
sort robots by position; sort walls
dfs(i, j):  // j = whether robot i+1 fires right
    if i < 0: return 0
    left  = max(pos[i] - d[i], pos[i-1] + 1)
    fireL = countWalls(left, pos[i])   + dfs(i - 1, 0)
    right = pos[i] + d[i]
    if i + 1 exists:
        right = min(right, j ? pos[i+1] - 1 : pos[i+1] - d[i+1] - 1)
    fireR = countWalls(pos[i], right) + dfs(i - 1, 1)
    return memo[i][j] = max(fireL, fireR)
answer = dfs(n - 1, 1)
```

Correctness invariant: in any optimal firing plan, adjacent bullets cover disjoint wall intervals - if two shots overlapped, trimming one loses no wall and removes the interaction - so summing per-shot wall counts over the chain yields the unique-wall total, and the DP's two-bit state captures every constraint a shot imposes on its neighbour. A wall or robot sharing a position is handled by the inclusive range ends: a robot counts a wall at its own position.

## Complexity

- **Time:** `O((n + m) log(n + m))` - sorting plus `2n` states, each with two binary searches.
- **Space:** `O(n)` for the memo table.

## Edge cases

- A robot whose range is fully blocked by a neighbour on both sides fires nothing useful.
- Two robots at adjacent positions with a wall between them: only the left robot's rightward shot can reach it if the right robot fires left far enough.
- A wall exactly at a robot's position: destroyed by that robot's shot in either direction.
- `distance[i]` exceeding the gap to the next robot: clipped by the neighbour logic.
- Robots that never fire: covered by taking `max` over both branches at every step.