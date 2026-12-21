We are given a permutation `nums` of `1..n` and a list of sequences, each a subsequence of `nums`. We must decide whether `nums` is the unique shortest common supersequence (SCS) of those sequences. The naive trap is to search over candidate supersequences or to simulate insertions: the search space is exponential, and checking "shortest" and "only" separately hides the real structure. The structure is a DAG: every sequence forces its elements to appear in order, and a common supersequence is exactly a topological order of those ordering constraints.

## The key observation

A sequence `a1, a2, ..., ak` is a subsequence of `X` iff every consecutive pair `(a1,a2), (a2,a3), ...` appears in `X` in that order - transitivity takes care of the rest. So it suffices to add a directed edge `a -> b` for each adjacent pair in each sequence. Then:

- Any topological order of this graph contains every sequence, and has length equal to the number of distinct values involved.
- Conversely every common supersequence induces such an order.

Hence the SCSs are exactly the topological orders. `nums` is the unique SCS precisely when the topological order is unique and uses all `n` values.

## Approach

Build the graph for values `1..n` (0-indexed), with an indegree array. Then run Kahn's algorithm, but instead of processing all zero-indegree nodes, insist that the frontier always has exactly one node:

- Initialize a queue with every node of indegree `0`.
- While the queue has exactly one node, pop it, relax its outgoing edges, and enqueue any neighbour whose indegree drops to `0`.
- At the end, return whether the queue is empty.

If at any point two nodes are available, swapping them produces a different topological order, so uniqueness fails and the loop stops with a non-empty queue. If every step had a single choice, the queue empties exactly after all nodes are consumed.

```text
indeg = [0] * n
graph = adjacency lists
for seq in sequences:
    for each consecutive pair (a, b) in seq:
        graph[a - 1].append(b - 1)
        indeg[b - 1] += 1

q = deque(i for i in 0..n-1 where indeg[i] == 0)
while length(q) == 1:
    u = q.popleft()
    for v in graph[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            q.append(v)
return length(q) == 0
```

Why it is correct: a DAG's topological order is unique iff every step of Kahn's algorithm has exactly one zero-indegree choice. When the frontier has one node, it is forced to come next in every valid order; when it has two, both orders are extendable, giving at least two distinct SCSs. An isolated or uncovered value produces a second frontier entry, which correctly rejects `nums` as not shortest. The input guarantees the sequences are subsequences of a permutation, so the graph is acyclic and the queue can only empty after a complete order.

## Complexity

- **Time:** `O(n + S)` where `S` is the total length of all sequences - each adjacent pair is inserted once and each edge relaxed once.
- **Space:** `O(n + S)` for the graph and indegree array.

## Edge cases

- A single sequence covering all values: the graph is a path, the order is unique, returns `true`.
- `sequences = [[1,2],[1,3]]`: two nodes become available, returns `false`.
- `sequences = [[1,2]]` with `n = 3`: uncovered value `3` adds a second frontier entry, returns `false`.
- Duplicate edges from repeated pairs are harmless - indegree counts match the number of stored edges.
- Sequences of length one contribute no edges; they only constrain values to exist.
