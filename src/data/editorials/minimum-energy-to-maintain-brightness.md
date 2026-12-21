A bulb that is on illuminates its own position plus both neighbors, at most 3 positions, and every time unit covered by any interval must reach total illumination `brightness`. Coordinates run up to $10^9$ and `n` up to $10^6$, so iterating time units or simulating bulb states is out; the trap is also treating the two decisions - how many bulbs per unit and which units are covered - as one problem.

## The key observation

Bulbs may be reconfigured freely between time units, so the total energy is the sum over covered time units of the minimum bulbs needed in that unit. Each on bulb covers at most 3 positions, so at least `ceil(brightness / 3)` are required; placing them at positions `0, 3, 6, ...` covers disjoint triples and achieves the requirement whenever `n >= brightness`, which is guaranteed. The per-unit cost is therefore always `ceil(brightness / 3)`, and the only remaining question is how many time units are covered.

## Approach

Sort intervals by start, merge them into disjoint maximal blocks (extending the last block whenever the next start does not exceed its end), then add `ceil(brightness / 3) * (end - start + 1)` per block.

```text
sort intervals by start
merged = [intervals[0]]
for [s, e] in intervals[1..]:
    if merged.last.end < s:
        merged.append([s, e])
    else:
        merged.last.end = max(merged.last.end, e)
ans = 0
for [s, e] in merged:
    ans += ceil(brightness / 3) * (e - s + 1)
return ans
```

After sorting, the merged blocks are exactly the maximal groups of overlapping intervals, and they are pairwise disjoint, so summing their lengths counts each covered time unit once - overlapping intervals that were not merged would double-count time, while uncovered time contributes nothing. Touching intervals such as `[1, 3]` and `[4, 6]` may be merged or left separate; either way the covered measure is identical, so the condition only has to reject true gaps. Since the per-unit bulb count is independent across units, total energy is `ceil(brightness / 3)` times the covered measure.

## Complexity

- **Time:** `O(m log m)` for the sort, with `m` the number of intervals.
- **Space:** `O(m)` for the merged list.

## Edge cases

- Overlapping intervals must merge to avoid double-counting time.
- Touching intervals: same total whether merged or not.
- `brightness = n`: needs `ceil(n / 3)` bulbs per covered unit.
- `brightness = 1`: one bulb per covered unit.
- Single-point interval `[0, 0]`: length 1.
- Huge coordinates: only lengths are ever summed, never individual time units.
