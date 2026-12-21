Given a DAG with `n` nodes in adjacency-list form, list every path from node 0 to node `n - 1`, in any order. The graph is guaranteed acyclic and `n <= 15`, so the number of paths can be exponential (up to $2^{n-2}$ in a complete DAG) but the input is small enough to enumerate them all.

A naive recursive enumeration is already viable; the reference writes it iteratively with a queue of partial paths. The trap to avoid is adding a visited set - paths may share nodes, and only a cycle would make a node repeat inside one path, which the DAG guarantee rules out.

## Approach

1. Start a queue with the single path `[0]`.
2. Pop a path and look at its last node `u`.
3. If `u == n - 1`, the path is complete: append it to the answer and do not extend it.
4. Otherwise, for each neighbor `v` of `u`, enqueue `path + [v]`.
5. Return the collected paths.

This is breadth-first search over path prefixes. Because the graph is a DAG, every extension strictly moves forward in topological order, so no path can loop and the queue eventually drains.

```text
q = queue([[0]])
ans = []
while q is not empty:
    path = q.pop_front()
    u = path[-1]
    if u == n - 1:
        ans.push(path)
        continue
    for v in graph[u]:
        q.push(path + [v])
return ans
```

Every queued path starts at 0 and follows edges, so anything recorded at the target really is a path from 0 to `n - 1`. Conversely, take any path `0 = p0, p1, ..., pm = n - 1`. Its prefix `[p0..pi]` is enqueued by induction: `[p0]` starts in the queue, and if `[p0..pi]` is dequeued with `pi != n - 1`, then `pi+1` is a neighbor and `[p0..pi+1]` is enqueued. The full path is therefore eventually dequeued and recorded. Each enqueued path is distinct because it is built by appending to a distinct parent, so no path is counted twice.

## Complexity

- **Time:** $O(n \cdot P)$ where $P$ is the number of paths - each path is copied when extended, costing its length, at most `n`. With `n <= 15`, `P` is bounded by $2^{n-2}$.
- **Space:** $O(n \cdot P)$ - the answer holds every path and the queue can hold all path prefixes at once.

## Edge cases

- A direct edge `0 -> n-1`: the path `[0, n-1]` is recorded immediately.
- No path from 0 to the target: the queue drains and the answer is empty.
- Target with no incoming edges: same as above.
- `n = 2`: either the single edge exists and `[[0, 1]]` is returned, or the answer is empty.
- A node with no outgoing edges that is not the target: its paths simply die out.
- Many paths through shared nodes: all are enumerated because there is no visited set.
