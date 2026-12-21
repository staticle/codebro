Move from `start` to `target` in the plane. Walking between any two points costs their Manhattan distance; a list of one-way special roads offers a cheaper (or dearer) jump from a given entry to a given exit for a fixed cost. Minimize the total. Coordinates reach `10^5` per axis, so a grid Dijkstra is out, and with up to 200 roads a DP over roads sorted by position is tempting - but roads may point backwards, so no monotone order exists. The trap is assuming the roads are directed the way you would like.

## The key observation

Any path alternates walking segments with special-road traversals. Between special points, walking is optimal at exactly Manhattan distance. So the only decisions that matter happen at road entry points: from any position you may walk to some road's entry, pay its cost, and land at its exit. That is a shortest-path problem on an implicit graph whose nodes are `start` and the road exits, with edges given by `manhattan + cost`, and whose target connects by walking.

## Approach

Run Dijkstra from `start` with a heap of `(cost, x, y)`. Pop the cheapest position; skip it if already settled; otherwise update `ans` with `cost + manhattan(position, target)` and relax every road: push `cost + manhattan(position, entry) + roadCost` at the road's exit. Settling on coordinates is safe because reaching the same point more cheaply makes everything downstream cheaper.

```text
heap = [(0, start)]
visited = set()
ans = infinity
while heap not empty:
    d, (x, y) = pop cheapest
    if (x, y) in visited: continue
    visited.add((x, y))
    ans = min(ans, d + |x - targetX| + |y - targetY|)
    for [x1, y1, x2, y2, cost] in specialRoads:
        push (d + |x - x1| + |y - y1| + cost, (x2, y2))
return ans
```

Every candidate path is a sequence of walks and roads, and Dijkstra's `d` for a settled position is the cheapest cost of any such sequence ending there - the heap explores sequences in non-decreasing cost order, and positive weights make first settlement final. `ans` therefore considers the best road sequence for each reached exit followed by the final walk, and the direct walk from `start` is considered at the first pop. Conversely every candidate corresponds to a real path, so the minimum is exact.

## Complexity

- **Time:** `O(R^2 log R)` - up to `R + 1` settled positions, each relaxing `R` roads through the heap.
- **Space:** `O(R)` for the heap and the settled set.

## Edge cases

- No road is cheaper than walking: the direct Manhattan distance is returned.
- A road whose exit is `target`: `ans` updates without an extra walk.
- A road whose entry is `start`: reachable immediately.
- Roads pointing "backwards": Dijkstra does not care; only a DP would.
- Several roads sharing entries or exits: the visited set settles each coordinate once.
- Using a road more than once never helps, since all costs are positive.
