A frog starts in lane `2` at point `0` of a three-lane road and wants to reach point `n`. At each point there is at most one obstacle, blocking one lane. Moving from point `i` to `i+1` in the same lane is free when the destination lane is clear, and a side jump - to *any* other lane at the same point - costs one. The task is to minimize side jumps. The naive trap is to think of the frog's exact path and enumerate or greedily follow it: the cheapest lane now can be blocked one step later, and revisiting that decision is exactly what the problem is about. With `n` up to `5 * 10^5`, the shape that works is a three-state dynamic program over the points.

## The key observation

At any point, all that matters is the cheapest cost of standing in each of the three lanes - a side jump at the same point can go directly to any lane, so there is never a reason to chain two jumps. After arriving at point `i`, the cost of being in lane `j` is the minimum of:

- the cost of arriving in lane `j` and staying, and
- one side jump from the cheapest lane reachable at point `i`.

That is `f[j] = min(f[j], min(f) + 1)`, applied only to lanes that are not blocked at `i`.

## Approach

Let `f = [f1, f2, f3]` hold the minimum side jumps to be in each lane at the current point. At point `0`, starting in lane `2`, `f = [1, 0, 1]` - reaching either other lane needs exactly one jump.

1. For each point `i` from `1` to `n`, let `v = obstacles[i]`.
2. If `v != 0`, lane `v` is blocked: set `f[v-1] = infinity`.
3. Compute `x = min(f) + 1`, the cost of a side jump from the best reachable lane.
4. For every lane `j` that is not blocked, set `f[j] = min(f[j], x)`.
5. Return `min(f)` at the end, since any lane at point `n` is acceptable.

```text
f = [1, 0, 1]
for v in obstacles[1..n]:
    if v != 0:
        f[v - 1] = infinity
    x = min(f) + 1
    for j in 0..2:
        if v != j + 1:
            f[j] = min(f[j], x)
return min(f)
```

The invariant is that after point `i` is processed, `f[j]` is the minimum number of side jumps needed to be at point `i` in lane `j`. Moving forward in the same lane costs nothing, which is why the old value survives the `min`; a side jump at point `i` costs one from any lane, which is `min(f) + 1`; and the blocked lane is unreachable, so it is invalidated first. Because every transition is one of those two moves, the invariant carries to `i+1`, and the minimum over lanes at `n` is the answer.

## Complexity

- **Time:** `O(n)` - three constant-time updates per point.
- **Space:** `O(1)` - only the three lane costs are stored.

## Edge cases

- No obstacles: `f` never changes and the answer is `0`.
- An obstacle in the starting lane at point `1` forces an immediate side jump, captured by invalidating that lane first.
- `n = 1` with clear endpoints returns `0`.
- At most one lane is blocked per point, so at least two lanes stay reachable and `f` never becomes all infinity.
- Obstacles at consecutive points in different lanes may require one jump per point; the DP handles each independently.
