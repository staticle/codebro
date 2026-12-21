Same setup as Separate Squares I, but now overlapping area is counted only once - the total is the union area of the squares, and the line must split that union into two equal halves. The trap is reusing the easy version's sum-of-squares formula (it overcounts overlaps) or binary searching while recomputing the union from scratch each time: the union area is the expensive part, and its profile changes only at square edges.

## Approach

Sweep a horizontal line upward with a segment tree over compressed x-coordinates.

- Turn each square into two events: `(y, x1, x2, +1)` and `(y + l, x1, x2, -1)`.
- Compress all `x1`, `x2` endpoints. A tree node covers an interval of elementary x-strips and stores `cnt` (active covers fully spanning it) and `len` (covered length): if `cnt > 0`, `len` is the full span; else a leaf is `0` and an inner node sums its children.
- Sort events by `y`. Between consecutive event heights the covered x-length is constant, so the union area is a sum of rectangles `dy * covered`.
- First pass: accumulate the total union area, then `target = area / 2`. Second pass: when a rectangle would cross `target`, interpolate inside it: `y0 + (target - area) / covered`.

```text
events = [(y, x1, x2, +1), (y + l, x1, x2, -1) for each square]
xs = sorted unique x1, x2
sort events by y
total = 0; y0 = 0
for (y, x1, x2, k) in events:
    total += (y - y0) * tree.covered
    tree.update(index(x1), index(x2) - 1, k)
    y0 = y
target = total / 2
area = 0; y0 = 0
for (y, x1, x2, k) in events:
    strip = (y - y0) * tree.covered
    if area + strip >= target:
        return y0 + (target - area) / tree.covered
    area += strip
    tree.update(index(x1), index(x2) - 1, k)
    y0 = y
return 0
```

The tree's `covered` is exactly the measure of the union of active x-intervals, so between two events the union's horizontal cross-section is constant and the area added is a rectangle. Summing rectangles over all strips gives the union area exactly once. The second pass walks the same strips in order, accumulating area below each height; the target lies inside the first strip where the running sum reaches it, and since area grows linearly there, interpolation gives the exact height where it equals the target. Then below and above both equal `target = total / 2` (above is `total - below`).

## Complexity

- **Time:** `O(n log n)` - sorting `2n` events and `O(log n)` per tree update, twice.
- **Space:** `O(n)` - events, compressed coordinates and the tree.

## Edge cases

- One square: returns `y + l / 2`.
- Identical or fully overlapping squares: the union is one square.
- Squares touching at an edge: half-open intervals `[x1, x2)` avoid double counting.
- The target landing exactly on an event height: interpolation returns that height.
- Several events sharing a `y`: strips of length zero are harmless.
- Large coordinates: lengths are integers, areas are accumulated in doubles.
