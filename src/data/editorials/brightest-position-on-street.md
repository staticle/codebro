Each lamp at `position` with `range` illuminates the inclusive interval `[position - range, position + range]`. The brightness of a point is the number of lamps covering it; return the brightest point, breaking ties by the smallest position. Coordinates span up to 10^8 in each direction, so the naive trap of marking every illuminated unit is far too slow, and comparing all pairs of lamps is `O(n^2)`. The constraint that matters is that brightness only changes where an interval starts or ends.

## The key observation

Overlay the intervals: brightness is constant between consecutive endpoints. That makes this a difference-array problem on compressed coordinates. Because the intervals are inclusive, a lamp is active at `right` and stops being active at `right + 1`, so the decrement goes at `r + 1`, not `r`.

## Approach

- For each lamp, compute `l = position - range` and `r = position + range`.
- Add `+1` at `l` and `-1` at `r + 1` in an event map.
- Sweep the sorted keys maintaining `s`, the current brightness.
- Whenever `s` exceeds the best seen (`mx`), record the key as the answer.
- Using a strict `>` keeps the earliest key on ties, and the keys are visited in ascending order.

```text
d = {}
for position, range in lights:
    l = position - range
    r = position + range
    d[l] += 1
    d[r + 1] -= 1

ans = 0; s = 0; mx = 0
for k in sorted(keys(d)):
    s += d[k]
    if s > mx:
        mx = s
        ans = k
return ans
```

The invariant after processing key `k` is that `s` equals the brightness at every point of the half-open interval `[k, next_key)`, and that `mx` is the maximum brightness over all processed coordinates with `ans` the smallest position attaining it. Initially no interval is active. Each event key aggregates every lamp that starts or stops there, so applying the deltas moves from the brightness just left of `k` to the brightness on `[k, next_key)`. Since a lamp contributes at exactly its inclusive interval, the `r + 1` decrement makes it stop after its last lit point. Ascending keys plus a strict comparison mean the first key reaching a new maximum is the smallest position with that brightness.

## Complexity

- **Time:** `O(n log n)` - sorting at most `2n` event keys, then a linear sweep.
- **Space:** `O(n)` for the event map.

## Edge cases

- `range = 0`: the lamp lights a single point, handled by `[l, l + 1)`.
- Negative positions and ranges extending past zero: nothing special, keys are just integers.
- Ties: example 1 has brightness 2 on `[-1, 3]`; the strict `>` returns `-1`.
- A single lamp returns its left endpoint, the smallest lit position.
- Touching intervals such as `[-5,-1]` and `[-1,3]` both cover `-1`, which the inclusive `r + 1` scheme gets right.
- The initial `ans = 0` is always overwritten, since the first event makes `s = 1 > mx`.
