Each drone is a position plus a travel range, and a drone reaches the target when the Manhattan distance from its position is at most its range. Return the index of the reachable drone with the smallest Manhattan distance, smallest index on ties, or `-1` if none can reach. With at most 100 drones and coordinates in `[-25, 25]`, the whole input is tiny; the traps are using Euclidean distance out of habit and losing the index tie-break by sorting.

## Approach

Scan the drones in order, tracking the best distance `mn` and answer `ans`. Update only on a strict improvement (`d <= r` and `mn > d`): because indices are visited in increasing order, a strict test keeps the earliest index on ties, while any smaller distance replaces the candidate.

```text
ans = -1; mn = INF
for i, (x, y, r) in enumerate(drones):
    d = abs(x - tx) + abs(y - ty)
    if d <= r and mn > d:
        ans = i; mn = d
return ans
```

Every drone is examined exactly once and the accept test is precisely the problem's reachability condition. Unreachable drones never touch the state; each reachable drone either improves the best distance or not. When the scan ends, `ans` is either `-1`, meaning no drone passed the test, or the minimum-distance reachable drone, with ties resolved to the smallest index by the strict comparison.

## Complexity

- **Time:** `O(len(drones))` - one pass.
- **Space:** `O(1)`.

## Edge cases

- Distance tie: the smallest index wins (drones 1 and 2 both at distance 2 in example 2 return 1).
- No drone in range: return -1.
- Drone sitting on the target: distance 0, always within range since ranges are at least 1.
- Range exactly equal to the distance: reachable, the test is `<=`.
- Negative coordinates: Manhattan distance is translation-invariant, so no adjustment is needed.
