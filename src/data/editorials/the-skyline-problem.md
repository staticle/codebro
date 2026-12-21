We must return the outer contour of a set of axis-aligned buildings as key points `[x, height]`, sorted by `x`, where each point starts a horizontal segment. Coordinates and heights go up to `2^31 - 1` and there are up to `10^4` buildings, so any per-coordinate grid or pairwise rectangle union is hopeless. The structural fact to exploit is that the skyline can only change at building edges: between consecutive edge coordinates nothing enters or leaves, so the height is constant.

## Approach

Collect every left and right edge into one list and sort it. Sweep a vertical line across those coordinates, maintaining a max-heap of active buildings keyed by height (the Python reference stores `[-height, left, right]` in a priority queue). Two lazy operations keep the heap honest:

- When the line reaches a coordinate, push every building whose left edge is `<= line` - they are active from now on.
- While the heap's top has `right <= line`, discard it: it has already ended and can no longer contribute.

The current height is the top's height, or `0` when the heap is empty. If it differs from the last recorded height, append `[line, height]`.

```text
lines = sorted(all left and right coordinates)
heap = max-heap by height
city = 0
sky = []
for line in lines:
    while city < n and buildings[city].left <= line:
        push(-height, left, right); city += 1
    while heap not empty and heap.top.right <= line:
        pop()
    high = -heap.top.height if heap not empty else 0
    if sky is empty or sky[-1][1] != high:
        sky.append([line, high])
return sky
```

At each line the heap's top is the tallest building covering that x. Expired buildings buried below the top are irrelevant until they surface, at which point the lazy pop removes them, so the reported height is always correct. A point is emitted exactly when the maximum height changes, which is precisely the definition of a key point; equal consecutive heights are suppressed, which merges adjacent buildings of the same height into one segment.

## Complexity

- **Time:** `O(n log n)` - sorting `2n` coordinates and `O(n)` heap pushes and pops, each `O(log n)`.
- **Space:** `O(n)` for the coordinate list and the heap.

## Edge cases

- Buildings that merely touch, e.g. `[[0,2,3],[2,5,3]]`: the height is `3` across both, giving `[[0,3],[5,0]]` with no point at `x = 2`.
- A short building hidden behind a taller one: it never becomes the maximum, so it produces no point.
- Overlapping buildings with the same height: merged into one segment.
- The contour always ends with a point at the last right edge and height `0`.
- Many buildings starting at the same coordinate: all are pushed before the height is read, so the tallest wins immediately.
