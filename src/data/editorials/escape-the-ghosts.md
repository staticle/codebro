You start at `(0, 0)` and want to reach `target`. Each turn you and every ghost move one unit in a cardinal direction, or stay, all simultaneously. You escape only if you reach the target strictly before every ghost - arriving at the same time counts as being caught. The naive trap is to simulate turns and look for a dodging strategy, but the question is whether escape is possible *regardless* of how the ghosts move, so any ghost that can arrive no later than you can simply walk straight to the target.

## The key observation

On an empty grid with four-directional moves, the minimum number of turns between two points is their Manhattan distance. You need `D = |tx| + |ty|` turns. A ghost at `(gx, gy)` needs `Dg = |tx - gx| + |ty - gy|` turns to reach the target. Escape is possible exactly when `D < Dg` for every ghost.

Why no ghost can intercept on the way when all `Dg > D`: suppose a ghost catches you at square `p` at time `t`. Then by the triangle inequality `Dg <= dist(g, p) + dist(p, target) <= t + (D - t) = D`, because at time `t` on a shortest path you are exactly `D - t` away from the target. So `Dg > D` for all ghosts rules out any interception. Conversely, if some `Dg <= D`, that ghost heads straight for the target and is there no later than you, so escape is impossible.

## Approach

Compute `D = |target[0]| + |target[1]|`, then check every ghost: return true iff all of them satisfy `|target[0] - x| + |target[1] - y| > D`.

```text
D = |tx| + |ty|
for each ghost (x, y):
    if |tx - x| + |ty - y| <= D:
        return false
return true
```

Every ghost is checked independently and the strict inequality encodes "before, not at the same time". The argument above shows the condition is both necessary and sufficient, so the single pass decides the problem.

## Complexity

- **Time:** $O(g)$ - one Manhattan distance per ghost.
- **Space:** $O(1)$ - two running values.

## Edge cases

- A ghost already on the target: `Dg = 0`, never an escape.
- A ghost at the origin: `Dg = D`, a tie, so no escape.
- Ties in general count as caught, hence the strict `>`.
- Several ghosts in the same position: each is checked, the result is the same.
- Negative coordinates: `abs` handles them.
- `target = [0, 0]`: `D = 0`, true only if no ghost starts at the origin.
