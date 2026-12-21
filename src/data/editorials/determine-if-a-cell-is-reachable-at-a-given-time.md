Movement is to any of the 8 neighbours, and the grid is infinite, so the only thing that matters is how fast you can close each coordinate gap and whether leftover seconds can be wasted. The trap is simulating a BFS over coordinates up to `10^9`, or assuming the arrival time must equal the minimum distance - the question asks for exactly `t` seconds, and revisiting cells is allowed.

## The key observation

In one second each coordinate changes by at most 1, so the minimum time to go from `(sx, sy)` to `(fx, fy)` is the Chebyshev distance `d = max(|sx-fx|, |sy-fy|)` - moving diagonally closes both gaps at once. Any extra time can be absorbed on an infinite grid: two seconds by stepping to a neighbour and back, one second by replacing a single step with a two-step zigzag that has the same net displacement. The single exception is starting already at the target: with `t = 1` you must leave the cell and cannot return in one move.

## Approach

If the start equals the target, return `t != 1`. Otherwise compute `dx` and `dy`, and return whether `max(dx, dy) <= t`.

```text
if (sx, sy) == (fx, fy):
    return t != 1
dx = abs(sx - fx)
dy = abs(sy - fy)
return max(dx, dy) <= t
```

The lower bound is the observation above: fewer than `max(dx, dy)` seconds cannot cover the larger gap. For the upper bound, a shortest path of `d` steps exists (take `min(dx, dy)` diagonal steps, then straight steps). If `t - d` is even, bounce to a neighbour and back each extra pair; if odd, replace one step by two steps with the same displacement, which costs one extra second, then bounce for the rest. This needs at least one step in the path, which is guaranteed when start and target differ. In the equal-cell case `t = 0` is the empty path, `t = 1` is impossible, and every `t >= 2` is a loop that returns.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `t = 0`: true only when the start is already the target.
- Same cell with `t = 1`: false - the special case that the distance formula alone would get wrong.
- Same cell with `t = 2` or more: true, a back-and-forth loop.
- `dx = dy`: a pure diagonal path reaches in `dx` seconds.
- `t` much larger than `d`: still true; extra seconds are wasted with loops.
- Huge coordinates (`10^9`): only subtractions and a comparison, no simulation.
