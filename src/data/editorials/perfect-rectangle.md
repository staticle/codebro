Given axis-aligned rectangles, decide whether they form an exact cover of one big rectangle: every point of the region covered exactly once - no gaps, no overlaps, and the union has no holes or ragged boundary. The naive traps are checking the total area alone (an overlap and a gap can cancel) and comparing rectangles pairwise ($O(m^2)$ at $m = 2 \cdot 10^4$). The area of the union must be checked, but area alone cannot see local defects; corner counts can.

## Approach

Compute the total area of all rectangles and the bounding box of the input, and count how many rectangle corners land on each point.

- `area = sum((a - x) * (b - y))` over rectangles.
- `minX/minY/maxX/maxY` over all corners.
- For each rectangle, increment the count of its four corners `(x, y)`, `(x, b)`, `(a, b)`, `(a, y)`.
- Reject if `area != (maxX - minX) * (maxY - minY)`.
- Reject if any of the four bounding-box corners has count other than 1.
- Remove those four corners; every remaining count must be 2 or 4.

```text
area = 0; cnt = {}
minX, minY, maxX, maxY = first rectangle's corners
for (x, y, a, b) in rectangles:
    area += (a - x) * (b - y)
    update minX, minY, maxX, maxY
    cnt[(x, y)] += 1; cnt[(x, b)] += 1
    cnt[(a, b)] += 1; cnt[(a, y)] += 1
if area != (maxX - minX) * (maxY - minY): return false
for each of the four bounding-box corners:
    if cnt[corner] != 1: return false
    delete cnt[corner]
return all counts are 2 or 4
```

In an exact cover, the four outer corners are corners of exactly one rectangle. Every other vertex of the arrangement is shared: a point on a boundary edge or a seam between two pieces gets 2 corners, and an interior point where four pieces meet gets 4. An odd count - 1 or 3 - means a corner is unmatched, which is exactly what a gap or an overlap produces (a rectangle ending where no other begins, or three pieces piling up). Area equality with the bounding box rules out global imbalance: overlaps would add area and holes would remove it. Together, matching area plus consistent corner sharing forces the pieces to partition the bounding box with no overlaps or holes.

## Complexity

- **Time:** $O(m)$ expected with a hash map ($O(m \log m)$ with a balanced map), one pass over rectangles and one over corners.
- **Space:** $O(m)$ for up to $4m$ corner entries.

## Edge cases

- One rectangle: trivially true.
- Two identical rectangles: area doubles, rejected.
- Rectangles meeting only at a corner: area shortfall or a stray corner count, rejected.
- Overlapping rectangles whose areas happen to sum to the bounding box: some corner count becomes 1 or 3, rejected.
- A hole inside the cover: its corners can look shared, but the total area is short of the bounding box, so the area check rejects it.
- Negative coordinates: handled by min/max, no normalization needed.
