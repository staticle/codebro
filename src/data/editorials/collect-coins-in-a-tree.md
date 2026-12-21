We start anywhere, may move along edges, and each stop collects all coins within distance 2. We must collect every coin and return to the start, counting every edge traversal; with `n` up to `3 * 10^4` we need linear work. One observation governs everything: a walk that returns to its start crosses each used edge an even number of times, so using an edge once is never worth it - the answer is twice the number of edges that must be used at all. The real task is deciding which edges those are.

## Approach

Prune the tree in two stages, using adjacency sets so removals are `O(1)`.

1. **Drop coin-free leaves.** A leaf with no coin has no coin beyond it, so visiting it can never help. Remove it, update its neighbor, and repeat if the neighbor becomes a coin-free leaf. What remains is the minimal subtree containing every coin, so every remaining leaf holds a coin.
2. **Drop two more layers.** A coin at a leaf is collected from distance 2, so the leaf itself and its neighbor never need to be entered. Remove all current leaves, then all leaves again. What survives is the core of the tree.
3. **Count.** Every surviving edge must be walked both ways, so the answer is twice the number of edges whose two endpoints are still present.

```text
build adjacency sets g
queue = leaves with coins[i] == 0
while queue not empty:
    i = pop
    for j in g[i]:
        remove i from g[j]
        if coins[j] == 0 and degree(j) == 1:
            push j
    clear g[i]
repeat 2 times:
    for i in snapshot of vertices with degree 1:
        for j in g[i]:
            remove i from g[j]
        clear g[i]
return 2 * count of edges (a, b) with g[a] and g[b] both non-empty
```

After stage 1 the tree is exactly the union of paths between coins. If an edge survives stage 2, each side contains a coin at distance at least 3 from that edge, so any walk collecting those coins must cross it - necessary. Conversely, every coin is within distance 2 of the surviving core (or the whole tree is that small), so a depth-first walk of the core collects everything - sufficient. Stage 1 is just the special case of pruning branches that contain no coin at all.

## Complexity

- **Time:** `O(n)` - each vertex and edge is removed at most once, and adjacency sets give `O(1)` deletion.
- **Space:** `O(n)` for the adjacency structure and queues.

## Edge cases

- No coins: stage 1 removes everything, answer 0.
- One coin: 0 - start on it.
- Coins adjacent to each other: 0 - both are within distance 2 of one vertex.
- A long path with coins at both ends: the core is the middle section, and the answer is twice its edge count (0 when the path is short).
- Single node: no edges, answer 0.
- Coins only in the middle of a tree: outer coin-free branches are pruned before the two-layer trim.
