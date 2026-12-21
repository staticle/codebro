Activating a point pulls in every point sharing its row or column, and that activation cascades: a point activated by a shared column can activate its row, and so on. With up to $10^5$ points and coordinates up to $10^9$, simulating the cascade point by point is far too slow, and the added point may sit at any integer coordinate. The reference solution never simulates anything: it groups points into activation classes up front and reads the answer off two sizes.

## The key observation

Treat every distinct x-coordinate as a "row node" and every distinct y-coordinate as a "column node". Each point is an edge between its row node and its column node, and two points activate each other exactly when they are connected through such edges. So an activation class is a connected component, and every point in a component activates exactly the points of that component - nothing more. The added point has one row and one column, so it can merge at most two components: the one containing its row and the one containing its column. The best possible activation count is therefore the two largest component sizes plus the new point itself.

## Approach

- Run union-find over a combined key space: use `x` directly for rows and `y + 3e9` for columns, so a row and a column can never collide numerically.
- For each point, union its row node with its column node.
- Count how many points sit in each component by walking every point's row root: `cnt[find(x)] += 1`. A component's point count is its size, since each point contributes one edge.
- Extract the two largest counts `mx1` and `mx2`, defaulting to 0 when fewer than two components exist.
- Return `mx1 + mx2 + 1`.

```text
uf = union-find on keys x (rows) and y + 3e9 (columns)
for (x, y) in points: uf.union(x, y + 3e9)
cnt = {}
for (x, _) in points: cnt[uf.find(x)] += 1
mx1 = mx2 = 0
for c in cnt.values():
    if c > mx1: mx1, mx2 = c, mx1
    elif c > mx2: mx2 = c
return mx1 + mx2 + 1
```

Every point of a component activates exactly that component, so the reachable totals are component sizes (activating one point) or the union of two components joined by the new point. The bound `mx1 + mx2 + 1` is achievable: pick the row of the largest component and the column of the second largest. Those two components are distinct, so no existing point has that exact coordinate pair - a point with both coordinates would connect the components - making the added point legal. When everything is one component, `mx2` stays 0 and the answer is `n + 1`: add a point on the shared line.

## Complexity

- **Time:** `O(n * alpha(n))` - two passes over the points with union-find operations.
- **Space:** `O(n)` - the union-find maps and the component count table.

## Edge cases

- A single point: one component of size 1, answer 2.
- All points share one row: one component, answer `n + 1`.
- All points mutually unrelated: `n` components of size 1, answer 3.
- A point like `(5, 5)`: the offset keeps row key 5 and column key 5 distinct.
- Ties for the largest component: any two components of maximal sizes give the same sum.
- The added coordinate is always available because coordinates are unbounded integers.
