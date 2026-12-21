A polyline passes through the points `(k, y[k])` and we may draw any horizontal line, at any real height, maximizing the number of intersections with the chart. Heights reach `10^9` and there are up to `10^5` points, so trying every candidate height is impossible. The naive trap is to count how many segments a height crosses without noticing that a line through a vertex touches two segments but intersects the chart only once there - and the endpoints deserve their own care.

## The key observation

Double every `y`: then even coordinates are original vertex heights and odd coordinates are the half-integer heights between them. A horizontal line at scaled height `q` intersects a segment whenever `q` lies between the segment's scaled endpoints. To count each chart point exactly once, give every segment the interval from its *start* vertex (inclusive) through its interior, up to but excluding its *end* vertex - the next segment counts that vertex as its start - and let the final segment include its end point. Then the number of segments covering `q` is exactly the number of intersections of the chart with that height, and a difference array over the intervals plus a sweep finds the maximum.

## Approach

- For each segment `i` from 1 to `n - 1`:
  - `start = 2 * y[i-1]`;
  - `end = 2 * y[i]`, adjusted for non-final segments: `-1` when rising, `+1` when falling (when it is the last segment, keep `end`).
  - Add `+1` at `min(start, end)` and `-1` at `max(start, end) + 1` in a difference map.
- Sort the keys and sweep, accumulating the running sum; the answer is the largest running sum.

```text
diff = {}
for i in 1..n-1:
    start = 2 * y[i-1]
    end = 2 * y[i]
    if i != n-1:
        end += (y[i] > y[i-1]) ? -1 : +1
    diff[min(start,end)] += 1
    diff[max(start,end)+1] -= 1
ans = cur = 0
for key in sorted(diff):
    cur += diff[key]
    ans = max(ans, cur)
return ans
```

For a rising segment the interval `[2a, 2b - 1]` covers its bottom vertex and every interior half-integer but not the top vertex; for a falling segment `[2b + 1, 2a]` covers the top vertex and the interior but not the bottom one. Either way the start vertex is counted and the end vertex is deferred to the next segment, so each vertex - except the last point, which the final segment includes - is counted exactly once, and no interior crossing is missed or doubled. Since segments occupy disjoint x-ranges, the sweep sum at `q` is exactly the number of distinct intersection points of the chart with that height, and maximizing over all `q` (both parities) covers every possible horizontal line.

## Complexity

- **Time:** `O(n log n)` - building the map is linear, sorting up to `2n` keys dominates.
- **Space:** `O(n)` for the difference map.

## Edge cases

- `n = 2`: a single segment, the answer is `1`.
- Strictly monotone `y`: every height crosses at most one segment, answer `1`.
- A local maximum: a line at its height touches the chart once there, while a line just below crosses both adjacent segments - the parity adjustment is what makes both correct.
- A local minimum: symmetric to the peak.
- Repeated heights separated by other points are fine; only *consecutive* equal heights are excluded by the constraints.
