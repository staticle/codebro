A bus circles `n` stops, and `distance[i]` is the length of the edge from stop `i` to stop `(i + 1) % n`. Given `start` and `destination`, return the shortest travel distance, in either direction. The stops form a cycle, so there are exactly two simple paths between any pair - the naive trap is to reach for BFS or to build a doubled array, when the whole problem is two sums.

## The key observation

The two directions around the circle split the total circumference into two complementary arcs. If one arc has length `t`, the other is `total - t`, so only one walk is needed: measure one direction, then take the minimum.

## Approach

The reference solution (Python) does exactly that:

- `s = sum(distance)` - the full circumference.
- Walk clockwise from `start`, adding `distance[cur]` and advancing `cur = (cur + 1) % n`, until `cur == destination`; call the accumulated length `t`.
- Return `min(t, s - t)`.

```text
s = sum(distance)
t = 0
n = len(distance)
while start != destination:
    t += distance[start]
    start = (start + 1) % n
return min(t, s - t)
```

Because `start` and `destination` are symmetric in this formulation, the code does not need to swap them: if `start > destination`, the walk simply wraps through stop `0`, producing the clockwise arc, and `s - t` is the other one. The modulo keeps the index in range without any special casing.

The edges of the circle form a cycle, and the walk from `start` to `destination` uses a contiguous set of edges whose total is `t`. The remaining edges form the other path, with total `s - t`. Any route between the two stops is one of these two arcs (a shortest route never doubles back on a cycle with non-negative weights), so the shortest distance is their minimum. The loop terminates because each step advances one stop around a finite cycle, and it stops exactly on reaching the destination.

## Complexity

- **Time:** `O(n)` - the walk visits each edge at most once, plus one pass for the total.
- **Space:** `O(1)` - two accumulators and an index.

## Edge cases

- `start == destination` - the loop never runs, `t = 0`, and the answer is `0`.
- `n = 1` - both stops are `0`, so the answer is `0` regardless of `distance[0]`.
- `start > destination` - the walk wraps; no swap is needed.
- Zero-length edges - harmless, since only sums are compared.
- Ties - both directions are equal and `min` picks either.
