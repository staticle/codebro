A directed graph is given as adjacency lists. A node is safe when every path starting there eventually reaches a terminal node (outdegree zero) - equivalently, when no cycle is reachable from it. With `n` up to `10^4` and up to `4 * 10^4` edges, running a cycle check from every node is `O(n(n + m))`, and a naive DFS that marks nodes visited without distinguishing "on the stack" from "finished" wrongly reports nodes that merely share a suffix with a cycle.

## The key observation

Safety is defined purely by successors: a terminal node is safe, and a node is safe exactly when all of its successors are safe. That is a backward propagation from the terminals, which is precisely Kahn's topological peel run on the reversed graph.

## Approach

- Build the reverse adjacency `rg`: for every edge `i -> j`, append `i` to `rg[j]`.
- Set `indeg[i]` to the outdegree of `i` in the original graph, `len(graph[i])`.
- Queue every node with outdegree `0` - the terminals.
- Pop a node `i` (it is safe) and walk its predecessors `j` in `rg[i]`: decrement `indeg[j]`; when it reaches `0`, all successors of `j` are already known safe, so enqueue `j`.
- Return every index whose counter reached `0`, scanned in ascending order.

```text
rg = reverse adjacency lists
indeg[i] = len(graph[i])
q = [i for i in 0..n-1 where indeg[i] == 0]
while q not empty:
    i = q.pop()
    for j in rg[i]:
        indeg[j] -= 1
        if indeg[j] == 0:
            q.push(j)
return [i for i in 0..n-1 where indeg[i] == 0]
```

The invariant is that a node is enqueued exactly when all of its successors have been enqueued before it. Terminals satisfy this vacuously. So for any node in the answer, its successors are all in the answer, and following successors can never cycle - a cycle would force a node to be dequeued after itself - so every path must terminate. Conversely, consider the nodes left with a positive counter at the end: each has at least one successor also left over (otherwise its counter would have hit zero), so one can follow successors forever inside that set, which in a finite graph means a reachable cycle. A node that reaches a cycle therefore never enters the answer. The returned set is exactly the safe nodes, and scanning indices keeps it sorted.

## Complexity

- **Time:** `O(n + m)` - each node enters the queue once and each edge is examined once while building `rg` and once while peeling.
- **Space:** `O(n + m)` for the reversed graph, the counters, and the queue.

## Edge cases

- Self-loop `i -> i`: the counter of `i` never reaches zero, so `i` is unsafe.
- All nodes terminal: every node is queued immediately, the answer is the whole graph.
- A pure cycle: no node is safe.
- A tail feeding into a cycle: the tail is unsafe too, since the cycle is reachable.
- `n = 1` with no edges: answer `[0]`.
- Nodes that only point at terminals are safe and are peeled in the same pass.
