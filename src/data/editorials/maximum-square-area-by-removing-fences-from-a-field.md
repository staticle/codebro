The field spans corners `(1,1)` to `(m,n)`, so it is `(m-1) x (n-1)`; interior horizontal and vertical fences may be removed, the boundary may not. Return the largest achievable square area modulo `10^9+7`, or `-1`. `m` and `n` reach `10^9`, but there are at most 600 interior fences per direction, so everything interesting is quadratic in the fence count, not in the dimensions.

## The key observation

A square after removals is delimited by two horizontal coordinates `a < b` and two vertical coordinates `c < d` with `b - a == d - c`. Fences strictly between the chosen coordinates get removed; the chosen ones (or the boundary) stay. So the problem reduces to: build the set of all pairwise distances among `{1, m} ∪ hFences`, do the same for `{1, n} ∪ vFences`, and find the largest distance common to both sets.

## Approach

For each dimension, append the two boundary coordinates, sort, and insert every difference `b - a` (`a < b`) into a hash set. Intersect the sets and take the maximum `d` (0 if empty). The answer is `d*d mod 10^9+7`, or `-1` when no common distance exists. The maximum must be taken before the modulo: comparing residues could pick the wrong side length.

```text
function distances(positions, limit):
    coords = positions + [1, limit]
    sort(coords)
    return { b - a for every pair a < b in coords }

hs = distances(hFences, m)
vs = distances(vFences, n)
common = hs intersect vs
if common is empty: return -1
d = max(common)
return (d * d) mod (10^9 + 7)
```

Every common distance `d` yields a square: choose the horizontal pair realizing `d` and the vertical pair realizing `d`, remove every fence strictly inside, and the four sides are kept. Conversely, every achievable square has equal side lengths, so its side length appears in both distance sets, and its area is at most the square of the maximum common distance. Since area grows with `d`, the maximum common distance gives the maximum area.

## Complexity

- **Time:** `O(H^2 + V^2)`, where `H = hFences.length + 2` and `V = vFences.length + 2` (at most 602 each).
- **Space:** `O(H^2 + V^2)` for the distance sets.

## Edge cases

- No common distance: `-1`, e.g. `m = 6, n = 7` with fences `[2]` and `[4]`.
- `m - 1 == n - 1`: the whole field is a square, and distance `m-1` is common.
- Distances reach `10^9`, so `d*d` needs 64-bit arithmetic before the modulo.
- Fences outside the chosen square are irrelevant - they are simply removed.
- Boundary fences can never be removed, which is exactly why `1` and the dimension are always in the coordinate list.
