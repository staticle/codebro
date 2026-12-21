An undirected, connected graph has $n \le 12$ nodes. Find the length (number of edges) of the shortest walk that visits every node; the walk may start and end anywhere and may revisit nodes and edges.

The trap is to run ordinary BFS on nodes, or to assume the answer is a Hamiltonian path over distinct nodes. Revisiting is often necessary - in a star you must return through the center - so the state must record both where we are and which nodes we have already seen. With $n \le 12$, that is at most $12 \cdot 2^{12} = 49152$ states, small enough for BFS.

## Approach

Use a multi-source BFS over states `(node, mask)`:

1. Push every `(i, 1 << i)` into the queue and mark it visited - starting anywhere is free.
2. Process the queue level by level, with `ans` counting edges.
3. When a state with `mask == (1 << n) - 1` is popped, return `ans`.
4. For each neighbor `j` of node `i`, compute `nst = st | (1 << j)` and push `(j, nst)` if unseen.

Because BFS explores by increasing distance, the first full-mask state popped is optimal.

```text
q = [(i, 1 << i) for i in 0..n-1]
vis = set(q); ans = 0
while q:
    for each state in current level:
        i, st = pop
        if st == (1 << n) - 1: return ans
        for j in graph[i]:
            nst = st | (1 << j)
            if (j, nst) not in vis:
                vis.add((j, nst)); push (j, nst)
    ans += 1
```

A state captures everything that matters for the future: the current node and the set of nodes already visited. The shortest way to reach a state never needs the exact route, only its length, so BFS distances over states are optimal - each transition adds exactly one edge. Every walk corresponds to a path through these states, and every state path corresponds to a real walk, so a full-mask state at distance `d` means some walk of length `d` visits all nodes. BFS pops states in nondecreasing distance, so the first full-mask state gives the minimum over all starting nodes and all walks. Initializing all `n` starting states at distance 0 encodes the free choice of start.

## Complexity

- **Time:** $O(2^n \cdot n^2)$ in the worst case - each state is expanded once and scans its adjacency.
- **Space:** $O(2^n \cdot n)$ for the visited set and queue.

## Edge cases

- `n = 1` - the initial state is already full, returns 0.
- A path graph - the answer is `n - 1`, by simply following the path.
- A star - revisiting the center is required; the 4-node example returns 4.
- A complete graph - the answer is `n - 1`.
- Repeated neighbor entries or extra cycles - the bitmask union makes them harmless.
