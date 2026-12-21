You are at `(x, y)`; a point is valid if it shares your x or your y; among valid points choose the smallest Manhattan distance, then the smallest index, or -1 if none exists. Nothing needs sorting: only the single best point matters, and "smallest index on ties" falls out of scanning left to right and updating only on a strict improvement.

## Approach

Initialize `bestIndex = -1` and `bestDist = infinity`. For each point `(a, b)` at index `i`: if `a == x or b == y`, compute `d = |a - x| + |b - y|`. If `d < bestDist`, set `bestDist = d` and `bestIndex = i`. Return `bestIndex`.

```text
bestIndex = -1; bestDist = infinity
for i, (a, b) in enumerate(points):
    if a == x or b == y:
        d = |a - x| + |b - y|
        if d < bestDist:
            bestDist = d
            bestIndex = i
return bestIndex
```

After processing the first `i+1` points, `bestDist` is the minimum distance among valid points in that prefix (infinity if none), and `bestIndex` is the smallest index attaining it. The induction step: a new valid point replaces the best only when strictly closer, so on an equal distance the earlier index is kept. At the end the stored point is valid, closest, and earliest among the closest - exactly the specification. If no valid point was seen, `bestIndex` remains -1.

## Complexity

- **Time:** `O(n)` - one pass, constant work per point.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A point exactly at `(x, y)`: distance 0, immediately optimal; later points can only tie, and strict comparison keeps it.
- No valid points: returns -1.
- Several valid points at the same minimum distance: the first index wins.
- A point sharing both coordinates: still a single valid point, distance 0.
- Points sharing neither coordinate are ignored even if geometrically close.
