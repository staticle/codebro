Given up to 200 axis-aligned rectangles with coordinates up to $10^9$, compute the area of their union modulo $10^9+7$. Overlaps must be counted once.

The traps are the usual ones for union area: a coordinate grid is impossible at $10^9$, inclusion-exclusion over $2^{200}$ subsets is impossible, and summing individual areas double counts overlaps. What is tractable is the structure: the union's area is the integral over $x$ of the length of the covered y-set, and that length only changes at rectangle edges.

## Approach

Sweep a vertical line over `x`, with events `(x1, y1, y2, +1)` and `(x2, y1, y2, -1)`:

1. Collect all y endpoints and sort them; they define elementary y intervals.
2. Sort events by x.
3. Maintain a segment tree over the compressed y intervals. Each node stores `cnt` - how many active rectangles fully cover its range - and `length` - the covered measure of its range. On an update over `[y1, y2)`, increment or decrement `cnt` on the $O(\log n)$ canonical nodes and pull lengths back up: a node with `cnt > 0` is fully covered, otherwise its length is the sum of its children (or 0 at a leaf).
4. Between consecutive event x-coordinates the active set is constant, so before applying event `i`, add `root.length * (x_i - x_{i-1})`.
5. Take the total modulo $10^9+7$ at the end.

```text
events = [(x1,y1,y2,+1),(x2,y1,y2,-1) for each rect]
ys = sorted(unique(all y endpoints))
tree = segment tree over intervals [ys[k], ys[k+1])
sort events by x
area = 0
for i, (x, y1, y2, k) in events:
    if i > 0: area += tree.covered_length * (x - prev_x)
    tree.update(index(y1), index(y2)-1, k)
return area mod 1e9+7
```

The sweep partitions the union into vertical slabs between consecutive event x-coordinates. Inside a slab no rectangle starts or ends, so the covered y-set is fixed and the slab's union area is exactly (covered y length) × (slab width). The segment tree maintains that covered length as the measure of the union of active y-intervals: a node covered by `cnt > 0` contributes its full geometric width regardless of children; otherwise only its children's covered parts count. Summing the slabs counts each point of the union exactly once, in the unique slab containing its x, so the total is the union area. Reducing modulo $10^9+7$ at the end is valid because the answer is an integer and modular reduction commutes with addition.

## Complexity

- **Time:** $O(n \log n)$ - $2n$ events, each updating $O(\log n)$ tree nodes, plus sorting.
- **Space:** $O(n)$ - the tree over at most $2n$ y-coordinates and the event list.

## Edge cases

- Two rectangles touching along an edge - zero overlap area, counted once.
- Identical rectangles - the second contributes nothing.
- Nested rectangles - the outer covers the inner; the counts handle it.
- A single rectangle - its area modulo the modulus.
- Coordinates up to $10^9$ - all lengths are 64-bit; only the final result is reduced.
- Several events at the same x - they produce zero-width slabs between them, so the within-group order does not change the area.
