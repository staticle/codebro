`n` focus points, some holding crystals, and directed runes. Magic starts at crystals and follows runes, so a focus point is satisfied when it is a crystal or receives flow; adding the fewest directed runes means making every node reachable from a crystal. With `n` up to 10^5 and edges up to 2 * 10^5, the trap is counting only isolated points, or treating each weakly connected component as if any internal edge were enough - a directed cycle with no crystal has no source of magic, and a DAG can have several source groups.

## The key observation

Collapse strongly connected components. Everything already reachable from a crystal needs nothing. In the remaining subgraph, look at the condensation DAG: a source SCC has no incoming rune from another unreached SCC, so it cannot receive magic and needs at least one added edge. One edge into each source SCC makes that SCC and all of its descendants reachable, so the number of source SCCs is both necessary and sufficient.

## Approach

The reference does not build SCCs explicitly. It first BFSes from every crystal, marking reachable nodes 1. It then runs a DFS over the still-unreached nodes (marked 2) and collects a postorder; reversing it yields a topological order of the condensation of the unreached part, sources first. Scanning that order, each node still marked 2 starts a new source SCC: BFS from it (marking everything it can reach as 1) and increment the answer. Later nodes of the same SCC or its descendants are already 1 and are skipped.

```text
build g from flowFrom -> flowTo
vis = [0] * n
q = all crystals; vis[c] = 1 for each
bfs(q)                          # magic already flowing

seq = []
for v in 0..n-1:
    if vis[v] == 0:
        dfs(v)                  # sets vis = 2, appends postorder
seq.reverse()

ans = 0
for v in seq:
    if vis[v] == 2:
        vis[v] = 1
        bfs(v)                  # covers the SCC and everything below it
        ans += 1
return ans
```

Invariant: at the start of the scan, `vis == 2` marks exactly the unreached nodes; during it, `vis == 1` marks nodes that either had a crystal path or were covered by an added rune. Reverse postorder is topological, so a source SCC is encountered before any node it can reach, and every non-source has an ancestor processed earlier. Hence each source is counted once, none is missed, and no non-source is counted.

## Complexity

- **Time:** `O(n + m)` - BFS and DFS touch each node and rune a constant number of times.
- **Space:** `O(n + m)` for the graph and the arrays.

## Edge cases

- Every node holds a crystal: answer 0.
- All nodes already reachable: answer 0.
- No runes at all: every non-crystal point is its own source SCC, so the answer is `n - (number of crystals)`.
- A cycle with no crystal: exactly one rune is needed, not one per node.
- A crystal inside a cycle: the whole cycle is reached for free.
- Several disconnected components: each contributes its own source SCCs.
- A very deep chain: an iterative DFS avoids recursion limits.
