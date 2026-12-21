The robot starts at `(0, 0)` facing north on an infinite plane and executes commands: `-2` turns left, `-1` turns right, and a positive `k` moves forward `k` units one at a time. Obstacles are points; the robot stops on the cell before one and continues with the next command. The answer is the largest squared distance from the origin reached at any moment, not the final distance. Naive traps: jumping `k` units at once skips obstacle checks on intermediate cells; measuring distance only after a whole command misses a maximum reached mid-move before the robot gets blocked; and scanning a list of obstacles on every step is far too slow.

## The key observation

Headings in clockwise order are north, east, south, west, which the reference encodes as `dirs = [0, 1, 0, -1, 0]`: heading `k` contributes `(dirs[k], dirs[k+1])`. Turning right is `k = (k + 1) % 4` and turning left is `k = (k + 3) % 4`. Obstacles are only tested for equality against the next cell, so a hash set is the right structure; each point is packed as `x * 200001 + y`, which is injective because the total movement span in one coordinate is at most `9 * |commands| <= 90000`, far below 200001.

## Approach

- Insert every obstacle into the set using the packed key.
- Keep the position `(x, y)`, heading `k`, and `ans`.
- For `-2` or `-1`, rotate `k`. For a move command, repeat `k` times: compute the next cell; if it is an obstacle, break out of the move; otherwise commit the step and update `ans` with `x*x + y*y`.
- Return `ans`.

```text
s = set of packed obstacle keys
dirs = [0, 1, 0, -1, 0]
x = y = k = ans = 0
for c in commands:
    if c == -2:
        k = (k + 3) % 4
    else if c == -1:
        k = (k + 1) % 4
    else:
        for step in 1..c:
            nx = x + dirs[k]; ny = y + dirs[k + 1]
            if (nx, ny) in s: break
            x = nx; y = ny
            ans = max(ans, x * x + y * y)
return ans
```

The simulation maintains that `(x, y)` is the robot's true position after the commands processed so far and `k` its true heading. Each move command is executed as exactly the unit steps the statement describes, and the obstacle test happens before each step, so the robot never enters an obstacle and stops at the first blocked step, matching the rule that it stays adjacent and moves on. `ans` is updated after every committed step, so by induction it is the maximum squared distance over all visited points. Modular arithmetic on `k` matches 90-degree rotations.

## Complexity

- **Time:** `O(|commands| + |obstacles| + total steps)`, with total steps at most `9 * |commands|` - each step does `O(1)` set work.
- **Space:** `O(|obstacles|)` for the hash set.

## Edge cases

- An obstacle at the origin: the robot starts there because only the next cell is tested, and it can never return.
- No obstacles: the robot just walks and `ans` is the farthest point.
- Only turn commands: `ans` stays 0.
- Negative coordinates: squaring removes signs, and the packed key remains injective over the used range.
- Duplicate obstacles: the set keeps one copy.
- Blocked on the first step of a move: the remaining steps are discarded, as required.
