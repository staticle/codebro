Given a connected undirected graph with exactly one cycle, return for every node the minimum number of edges to any node of the cycle. The graph has up to 10^5 nodes and exactly `n` edges - a "unicyclic" graph: one cycle with trees hanging off it. The naive trap is a BFS from each node until it touches a cycle, which is `O(n^2)`, or a DFS that tracks parents but loops forever on the cycle itself. Another trap is assuming the cycle is short or that all nodes lie on it.

## The key observation

Repeatedly delete degree-1 vertices. In a connected graph with exactly one cycle, this peels off every tree and leaves exactly the cycle. Better, each peeled vertex's surviving neighbor is one step closer to the cycle, so distance information can be filled in the reverse of the peeling order.

## Approach

- Store the adjacency lists as sets, so an edge can be deleted from both ends in `O(1)`.
- Put every node of degree 1 into a queue.
- Pop `i`: it has a single surviving neighbor `j`. Remove `i` from `j`'s set, record `parent[i] = j`, and if `j`'s degree drops to 1, enqueue `j`. Clear `i`'s set and append `i` to the peel sequence.
- Nodes never queued are cycle nodes; their answer stays 0.
- Walk the peel sequence in reverse: `ans[i] = ans[parent[i]] + 1`.

```text
g = adjacency sets
q = deque(i for i in 0..n-1 if len(g[i]) == 1)
parent = [0] * n
seq = []
while q not empty:
    i = q.popleft()
    seq.push(i)
    for j in g[i]:            # exactly one surviving neighbor
        g[j].remove(i)
        parent[i] = j
        if len(g[j]) == 1: q.push(j)
    g[i].clear()

ans = [0] * n
for i in reversed(seq):
    ans[i] = ans[parent[i]] + 1
return ans
```

Removing a leaf keeps the remaining graph connected and unicyclic, so no cycle node ever reaches degree 1 and the queue drains exactly the tree nodes. When `i` is popped, `parent[i]` is still present and lies on the unique path from `i` toward the cycle, one edge closer. Processing the peel sequence backwards processes nodes nearest the cycle first, so by induction `ans[parent[i]]` is already the true distance and `ans[i] = ans[parent[i]] + 1` is exactly the distance of `i`. Cycle nodes are initialized to 0, which is their correct distance.

## Complexity

- **Time:** `O(n)` expected - every node is queued once and every edge is removed once, with `O(1)` average set operations.
- **Space:** `O(n)` for the adjacency sets, the queue, the parent array and the answers.

## Edge cases

- The graph is a pure cycle (e.g. a triangle): the queue starts empty and every answer is 0.
- A long path hanging off the cycle: distances increase by one along it.
- Several trees attached to different cycle nodes: each is peeled independently and anchored to its own attachment point.
- A node adjacent to the cycle gets distance 1.
- A star-shaped tree feeding into one cycle node: distances are the usual tree depths.
