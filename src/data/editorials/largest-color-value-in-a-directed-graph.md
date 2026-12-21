In a directed graph whose nodes have lowercase-letter colors, a path's color value is the largest number of times any one color appears along it. We need the maximum color value over all valid paths, or `-1` if the graph has a cycle. With $10^5$ nodes and edges, enumerating paths is hopeless: a DAG can contain exponentially many of them. What matters is that a path ending at a node can be extended only through that node's outgoing edges, so the best count for each color at each node can be computed once, in topological order.

## Approach

Run Kahn's topological sort while doing dynamic programming. Let `dp[v][c]` be the maximum number of color-`c` nodes on any path that ends at `v`. For a source, the only path ending there initially is the single node itself, so set its own color count to one. For an edge `u -> v`, a path ending at `v` can be formed by extending any path ending at `u`; the count for color `c` becomes `dp[u][c]` plus one exactly when `v` has color `c`.

Process nodes in topological order so `dp[u]` is final before it is used. Decrementing indegrees discovers the order, and the same traversal updates every `dp[v]` from each predecessor. Track the largest table entry seen as the answer. If fewer than `n` nodes are processed, a cycle remains and the answer is `-1`.

```text
indegree = [0] * n
graph = adjacency lists
for (a, b) in edges:
    graph[a].push(b)
    indegree[b] += 1

dp = n x 26 zeros
queue = all nodes with indegree 0
for v in queue:
    dp[v][color(v)] = 1

seen = 0
answer = 1

while queue not empty:
    u = queue.pop()
    seen += 1
    for v in graph[u]:
        indegree[v] -= 1
        if indegree[v] == 0:
            queue.push(v)
        for c in 0 .. 25:
            add = 1 if color(v) == c else 0
            dp[v][c] = max(dp[v][c], dp[u][c] + add)
            answer = max(answer, dp[v][c])

return -1 if seen < n else answer
```

The invariant is that when a node leaves the queue, every path ending at it has been considered, so its `dp` row is the exact best count for each color. This holds by induction on topological position: sources start correctly, and each incoming edge relaxes the row using a predecessor that is already final. The answer is the maximum over all endpoints, which covers every path. Kahn's algorithm removes all nodes exactly when the graph is acyclic; otherwise the remaining nodes contain a cycle, so returning `-1` is correct.

## Complexity

- **Time:** `O(26(n + m))`, which is `O(n + m)` because the alphabet size is fixed at 26.
- **Space:** `O(26n + m)` for the DP table and adjacency lists.

## Edge cases

- A self-loop is a cycle, so the result is `-1`.
- A graph with no edges: each node is a path, and the answer is `1`.
- Several disconnected components: the maximum is taken over all of them.
- A cycle in one component makes the whole graph invalid, even if another component is acyclic.
- Repeated colors along a path increase only that color's count; the other 25 entries stay unchanged.
