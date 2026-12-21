The union area of two axis-aligned rectangles, each given by a bottom-left and top-right corner. Coordinates are bounded by $10^4$, so each area is at most $4 \cdot 10^8$ and the sum at most $8 \cdot 10^8$ - it fits a signed 32-bit integer, though intermediate products in narrower types would not. The naive trap is adding the two areas and either double-counting the overlap or subtracting a "negative overlap" when the rectangles are disjoint, which silently inflates the answer.

## Approach

Use inclusion-exclusion: the union is the sum of the areas minus the intersection. Each area is width times height, `(x2 - x1) * (y2 - y1)`. The intersection of two axis-aligned rectangles is itself a rectangle: its x-interval is the overlap of `[ax1, ax2]` and `[bx1, bx2]`, namely `[max(ax1, bx1), min(ax2, bx2)]`, and similarly for y. Its width is `min(ax2, bx2) - max(ax1, bx1)` and its height is `min(ay2, by2) - max(ay1, by1)`. Either can be negative or zero when the rectangles are separated or merely touch, so clamp both to zero before multiplying.

```text
areaA = (ax2 - ax1) * (ay2 - ay1)
areaB = (bx2 - bx1) * (by2 - by1)
w = min(ax2, bx2) - max(ax1, bx1)
h = min(ay2, by2) - max(ay1, by1)
return areaA + areaB - max(w, 0) * max(h, 0)
```

Why is this exact? Inclusion-exclusion holds for any two sets: $|A \cup B| = |A| + |B| - |A \cap B|$. The expression for the intersection is correct because a point is in both rectangles exactly when its x lies in both x-intervals and its y in both y-intervals, which is precisely the computed ranges. Clamping only changes the result when the true intersection is empty, where its area is zero anyway.

## Complexity

- **Time:** $O(1)$ - a fixed number of arithmetic operations.
- **Space:** $O(1)$.

## Edge cases

- Disjoint rectangles: one clamped dimension is zero, so the overlap term vanishes.
- Rectangles touching along an edge or corner: zero-area intersection, same handling.
- One rectangle fully inside the other: the intersection is the inner rectangle, and the formula reduces to the outer area.
- Identical rectangles: area plus area minus area equals the area.
- Negative coordinates: differences are still positive because `x1 <= x2`, and `min`/`max` handle the ordering.
