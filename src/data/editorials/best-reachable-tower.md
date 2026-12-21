Each tower is `[x, y, q]` - coordinates plus a quality factor - and a tower is reachable when its Manhattan distance to `center` is at most `radius`. Among reachable towers, return the coordinates of the highest-quality one, breaking ties by the lexicographically smallest coordinate pair, or `[-1, -1]` if none is reachable. With `n` up to 10^5, the trap is reaching for spatial machinery - grids, interval trees, KD-trees - when both the reachability test and the selection rule are plain per-tower facts.

## The key observation

Reachability depends on one tower at a time, and the selection rule is a total order: prefer larger `q`, and among equal `q` prefer the smaller `(x, y)`. A single pass that keeps the running best under that order is all the structure the problem needs.

## Approach

Scan every tower. Skip any whose distance `|x - cx| + |y - cy|` exceeds `radius`. Otherwise replace the current best when the new tower has strictly larger quality, or equal quality and lexicographically smaller coordinates.

```text
best = none
for (x, y, q) in towers:
    if abs(x - cx) + abs(y - cy) > radius: continue
    if best is none or q > best.q: best = (x, y, q)
    else if q == best.q and (x, y) < (best.x, best.y): best = (x, y, q)
return [-1, -1] if best is none else [best.x, best.y]
```

The towers are independent: skipping an unreachable tower never affects another tower's status, so filtering and selecting commute. Comparing each survivor against the running best is the standard pairwise reduction of the order "maximize `q`, then minimize `(x, y)`"; because that comparison is strict and total, the final survivor is the unique minimum under the order among all reachable towers. If no tower passes the distance test, `best` stays empty and the sentinel `[-1, -1]` is returned. The distance test uses `<=`, so a tower exactly `radius` away counts as reachable.

## Complexity

- **Time:** `O(n)` - one pass with constant work per tower.
- **Space:** `O(1)` beyond the input.

## Edge cases

- No tower within `radius`: return `[-1, -1]`.
- `radius = 0`: only a tower sitting exactly on `center` qualifies; distance 0 passes the `<=` test.
- Quality ties: resolved by lexicographic coordinate order, comparing `x` first and `y` only on a tie.
- Coordinates and center components up to 10^5: Manhattan distances stay well inside any integer type.
- A tower located at the center with the maximum quality always wins, coordinates or not.
