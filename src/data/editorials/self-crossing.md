A path starts at the origin and walks north, west, south, east, repeating counter-clockwise, with segment lengths `distance[i]`. Decide whether it crosses or touches itself. With up to $10^5$ segments, checking every pair of segments is $O(n^2)$; the constraint calls for a local characterization.

## Approach

Because the directions rotate and every length is positive, the path is an outward spiral until it is not: a crossing happens only when a new segment reaches back into one of the previous few segments. Exactly three local patterns need to be tested at segment `i`:

- The spiral closes: `d[i] >= d[i-2]` and `d[i-1] <= d[i-3]` - segment `i` hits the segment three steps back.
- A square has been completed and the new segment reaches through it: `i >= 4`, `d[i-1] == d[i-3]`, and `d[i] + d[i-4] >= d[i-2]`.
- After a contraction, the segment crosses two back: `i >= 5`, `d[i-2] >= d[i-4]`, `d[i-1] <= d[i-3]`, `d[i] >= d[i-2] - d[i-4]`, and `d[i-1] + d[i-5] >= d[i-3]`.

```text
d = distance
for i from 3 to len(d) - 1:
    if d[i] >= d[i-2] and d[i-1] <= d[i-3]:
        return true
    if i >= 4 and d[i-1] == d[i-3] and d[i] + d[i-4] >= d[i-2]:
        return true
    if i >= 5
       and d[i-2] >= d[i-4]
       and d[i-1] <= d[i-3]
       and d[i] >= d[i-2] - d[i-4]
       and d[i-1] + d[i-5] >= d[i-3]:
        return true
return false
```

The correctness argument is an induction on `i` over the invariant "the prefix up to `i-1` is simple". Segment `i` is parallel to `i-2, i-4, ...` and perpendicular to `i-1, i-3, ...`, so any older segment is shielded by the recent ones. Since all lengths are positive, the only ways segment `i` can penetrate the shield are the three configurations above: hitting the wall at `i-2`, passing through the gap of a completed square, or entering a spiral that has contracted past its own earlier arm. If none of the conditions fires, segment `i` ends inside a fresh region and the prefix up to `i` is still simple. Longer-range crossings cannot appear without one of these conditions having fired first.

## Complexity

- **Time:** `O(n)` - one pass over the segments.
- **Space:** `O(1)` - only indices into the input array.

## Edge cases

- Fewer than four segments: no crossing.
- `[2,1,1,2]`: `true`, the spiral closes on itself.
- `[1,2,3,4]`: `false`, an expanding spiral.
- Endpoint contact counts: `[1,1,1,2,1]` returns `true` even though the path only touches at `(0, 0)`.
- Equal consecutive lengths: handled by the `>=` and `==` tests.
