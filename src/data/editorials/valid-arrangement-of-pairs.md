Each pair `[u, v]` is a directed edge from `u` to `v`. A valid arrangement is exactly an Eulerian trail that uses every edge once: the end of one edge must be the start of the next. Backtracking over permutations is hopeless for `n` up to `10^5`, and a greedy walk that simply follows unused edges can enter a cycle and get stuck before covering everything. The guarantee that an arrangement exists is the key extra structure.

## The key observation

In a directed graph with an Eulerian trail, every vertex has equal in-degree and out-degree except possibly two: the trail's start has one more outgoing edge, and its end has one more incoming edge. If every vertex is balanced, the graph has an Eulerian circuit and any vertex with an outgoing edge can start. Hierholzer's algorithm handles the cycle trap by consuming edges depth-first and recording them *after* the recursion returns, then reversing that postorder.

## Approach

Build an adjacency map `g` from each vertex to its outgoing neighbors, and an `indeg` map. Choose `start` as the first pair's start, then look for a vertex `u` with `len(g[u]) == indeg[u] + 1`; that is the unbalanced trail start. If none exists, the initial choice is fine for the circuit.

The recursive `dfs(u)` repeatedly pops an unused edge `u -> v`, recurses into `v`, and only then appends `(u, v)` to the answer. Popping the edge is the visited marker, so cycles and repeated vertices need no separate bookkeeping. Reversing the postorder produces the trail in forward order.

```text
g = map from vertex to list of outgoing neighbors
indeg = map from vertex to incoming count

for (u, v) in pairs:
    g[u].append(v)
    indeg[v] += 1

start = pairs[0][0]
for u in keys(g):
    if length(g[u]) == indeg[u] + 1:
        start = u
        break

ans = []

dfs(u):
    while g[u] is not empty:
        v = g[u].pop()
        dfs(v)
        ans.append((u, v))

dfs(start)
reverse(ans)
return ans
```

The invariant is that the edges appended so far form a reverse trail in the part of the graph already consumed: when `(u, v)` is appended, every edge reachable from `v` has already been placed after it. Reversing therefore gives a sequence where consecutive pairs join. The balance condition picks a start from which the trail cannot be stranded with unused edges, and the existence guarantee rules out disconnected edge groups, so Hierholzer consumes all of them.

## Complexity

- **Time:** `O(n)` expected - each pair is pushed and popped once, with hash-map adjacency operations.
- **Space:** `O(n)` for the graph, the degree map, the answer and the recursion stack.

## Edge cases

- One pair: the answer is that pair.
- An Eulerian circuit, where every vertex is balanced: starting anywhere with an outgoing edge still consumes every edge.
- The unbalanced start is not the first pair's start: the degree scan finds it.
- Several cycles sharing vertices: postorder stitching merges them into one trail.
- Large coordinate values: they are only map keys, never array indices.
- An invalid input cannot occur here, because the statement guarantees that a valid arrangement exists.
