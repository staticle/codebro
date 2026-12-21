Each bomb is a circle, and detonating one triggers every bomb whose center lies inside its radius, which can trigger others in turn. The tempting shortcut is to treat the bombs as an undirected graph and take connected components, but that is wrong: bomb `i` may reach bomb `j` while `j` cannot reach `i`, because the radii differ. The relation is directed. With `n <= 100`, building the directed graph and searching from every starting bomb is easily fast enough.

## Approach

For every pair `i < j`, compute the Euclidean distance between their centers. If it is at most `r_i`, add an edge `i -> j`; if it is at most `r_j`, add `j -> i`. Both edges can exist, or only one, or neither.

Then, for each possible first bomb, run a BFS or DFS over the directed graph, marking bombs as they are reached. The size of the visited set is the number of bombs that would detonate. Keep the maximum, and return `n` early if some start reaches everything. The reference implementation uses `hypot` for the distance and a queue (or an append-while-iterating list in Python) for the traversal.

```text
g = [empty list for each bomb]

for i from 0 to n-2:
    for j from i+1 to n-1:
        dist = hypot(bombs[i].x - bombs[j].x,
                     bombs[i].y - bombs[j].y)
        if dist <= bombs[i].radius: g[i].append(j)
        if dist <= bombs[j].radius: g[j].append(i)

ans = 0
for start in 0 .. n-1:
    visited = {start}
    queue = [start]
    while queue is not empty:
        u = queue.pop()
        for v in g[u]:
            if v not in visited:
                visited.add(v)
                queue.push(v)
    if size(visited) == n: return n
    ans = max(ans, size(visited))

return ans
```

The graph contains exactly the direct-detonation relations, so a bomb detonates after starting at `s` if and only if it is reachable from `s`. The traversal visits every reachable vertex once and never leaves the reachable set, making its count exact. Taking the maximum over all starts therefore gives the best single bomb to detonate.

## Complexity

- **Time:** `O(n^3)` worst case - `O(n^2)` to build the graph and `O(n^2)` per traversal for `n` starts.
- **Space:** `O(n^2)` for the graph plus `O(n)` for the visited set and queue.

## Edge cases

- A single bomb: the answer is `1`.
- No bomb reaches another: every traversal visits one bomb, so the answer is `1`.
- Asymmetric radii: the directed edges correctly allow a chain in one direction only.
- A long chain: starting at its head reaches all members; starting in the middle reaches only the suffix.
- Distance exactly equal to a radius: the `<=` comparison includes the bomb.
- Coincident centers: distance zero is within any positive radius.
- Large coordinates: `hypot` compares the actual distance against the radius without squaring overflow concerns.
