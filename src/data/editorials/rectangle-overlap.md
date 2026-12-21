Two axis-aligned rectangles are given as `[x1, y1, x2, y2]` with bottom-left and top-right corners, and we must decide whether their intersection has positive area. Merely touching along an edge or at a corner does not count. The trap is to compare corners with inclusive inequalities, or to check only one axis - both mistakes report overlaps for rectangles that only touch or that are separated vertically.

## The key observation

Project the rectangles onto each axis. On the x-axis the intersection is the interval `[max(x1, x3), min(x2, x4)]`, and it has positive length exactly when `max(x1, x3) < min(x2, x4)`. The same holds for y, and the rectangles overlap iff both projections do. Equivalently, they fail to overlap when `rec2` lies entirely above, below, right or left of `rec1`, with touching included in those cases.

## Approach

- Unpack both rectangles into `x1, y1, x2, y2` and `x3, y3, x4, y4`.
- Return false if `y3 >= y2` (rec2 above), `y4 <= y1` (below), `x3 >= x2` (right) or `x4 <= x1` (left).
- Otherwise return true.

```text
x1, y1, x2, y2 = rec1
x3, y3, x4, y4 = rec2
if y3 >= y2 or y4 <= y1 or x3 >= x2 or x4 <= x1:
    return false
return true
```

If none of the four conditions holds, then `y3 < y2`, `y4 > y1`, `x3 < x2` and `x4 > x1`; together with the valid ordering inside each rectangle this gives `max(x1, x3) < min(x2, x4)` and `max(y1, y3) < min(y2, y4)`, so the intersection has positive width and height. If one condition holds, the corresponding projections are disjoint or only touch, so the area is zero. The four conditions are exactly the ways two intervals can fail to overlap with positive length, so the test is both necessary and sufficient.

## Complexity

- **Time:** `O(1)` - four comparisons.
- **Space:** `O(1)`.

## Edge cases

- Edge contact, e.g. `[0,0,1,1]` and `[1,0,2,1]`: false, and `>=` handles it.
- Corner contact: false for the same reason.
- Containment, e.g. `[0,0,4,4]` and `[1,1,2,2]`: true.
- Identical rectangles: true.
- Negative coordinates work unchanged.
- Coordinates up to `10^9` are only compared, never multiplied, so there is no overflow concern.
