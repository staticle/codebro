A robot starts at the origin and repeats `command` forever, moving one step right or up per character. Obstacles destroy it on contact, and we must decide whether it can reach `(x, y)` intact - with coordinates up to 1e9. The naive trap is simulating step by step: the destination may require about a billion loops. The command has at most 1000 characters and there are at most 1000 obstacles, so the work must be proportional to those, using arithmetic over whole loops.

## The key observation

One pass of the command ends at a fixed displacement `(dx, dy)` - the counts of `R` and `U`. After `k` full passes plus a prefix of the next pass, the position is `k*(dx, dy) + (px, py)`, where `(px, py)` lies on the single-pass prefix path (including `(0,0)` and `(dx, dy)`). So the entire infinite trajectory is described by a small prefix set plus a loop count.

## Approach

- Record every prefix position of one pass in a set.
- Fold the destination back by full loops: `k = min(x // dx, y // dy)`; if `(x - k*dx, y - k*dy)` is not a prefix point, the destination is unreachable.
- For each obstacle with `a <= x` and `b <= y`, fold it the same way; if its residual is a prefix point, the robot touches it on the way, so return `false`.
- Otherwise return `true`.

Why `min` works: prefix coordinates lie in `[0, dx] x [0, dy]`, so for a reachable point one quotient is the true loop count; the other can be one more only at the loop end, whose residual `(0,0)` is still a prefix point.

```text
prefix = {(0,0)}
px = py = 0
for c in command:
    if c == 'U': py += 1 else: px += 1
    prefix.add((px, py))
dx, dy = px, py

k = min(x // dx, y // dy)
if (x - k*dx, y - k*dy) not in prefix: return false

for (a, b) in obstacles:
    if a > x or b > y: continue
    k = min(a // dx, b // dy)
    if (a - k*dx, b - k*dy) in prefix: return false

return true
```

A point `(X, Y)` is visited exactly when `(X - k*dx, Y - k*dy)` is a prefix point for `k = min(X // dx, Y // dy)`; the fold argument shows this test loses no representation. For the destination that is reachability. For an obstacle, having coordinates at most the destination's and different from them means it is visited strictly earlier - the trajectory is monotone in both axes - so a reachable obstacle implies destruction before arrival. Obstacles beyond the destination are filtered out, since touching an obstacle after arrival does not matter.

## Complexity

- **Time:** `O(|command| + |obstacles|)` - one pass plus a constant-time fold per obstacle.
- **Space:** `O(|command|)` for the prefix set.

## Edge cases

- No obstacles: only the destination fold matters.
- Obstacle beyond the destination, e.g. `(4,2)` when the destination is `(3,2)`: ignored, `true`.
- Obstacle on the path before the destination: `false`.
- Destination exactly at a loop boundary, e.g. `(2,1)` for `"URR"`: residual `(0,0)`, reachable.
- `x = 0` or `y = 0`: the corresponding quotient is 0, so the residual must lie on an early prefix; handled uniformly.
- An obstacle that is never visited: its residual is not a prefix point, so it is ignored.
- At least one `R` and one `U` is guaranteed, so `dx, dy >= 1` and the divisions are safe.
