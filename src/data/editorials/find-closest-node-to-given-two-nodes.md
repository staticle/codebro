In a directed graph where every node has at most one outgoing edge, return the node reachable from both `node1` and `node2` that minimizes the larger of the two distances; break ties by smallest index; return `-1` if there is none. The naive trap is computing distances per candidate - a BFS for every possible meeting node is `O(n^2)` at `n = 10^5`. Another trap is a single simultaneous BFS: the two sources have different distances to each node, so one queue with one distance array cannot represent both.

## The key observation

The metric for node `i` is `max(d1[i], d2[i])`, where `d1` and `d2` are the shortest distances from `node1` and `node2`. Both arrays are independent of the candidate, so two traversals - one per source - give everything. The graph is unweighted, so BFS computes each array in `O(n)`; and because each node has at most one outgoing edge, each BFS is really a walk along a chain that ends in a sink (`-1`) or enters a cycle, with the visited check stopping it either way.

## Approach

- Build an adjacency list from `edges`, skipping `-1` entries (each list holds at most one target).
- Run BFS from `node1` and from `node2`, filling `d1` and `d2` initialized to infinity.
- Scan `i` from `0` to `n-1`, tracking the best `max(d1[i], d2[i])` with a strict `<` improvement, so the first (smallest) index wins ties.
- Return the best index, or `-1` if none improved.

```text
g[i] = [edges[i]] if edges[i] != -1
d1 = bfs(g, node1)
d2 = bfs(g, node2)
ans = -1, best = infinity
for i in 0..n-1:
    t = max(d1[i], d2[i])
    if t < best:
        best = t
        ans = i
return ans
```

`bfs` relaxes each edge once, so `d1[i]` is the true shortest distance from `node1` (in an unweighted graph the first visit is optimal), and unreachable nodes stay at infinity. Then `max(d1[i], d2[i]) < infinity` exactly when `i` is reachable from both, and the scan picks the minimum of that value over all nodes, keeping the smallest index on ties by construction. If no node is reachable from both, `ans` stays `-1`.

## Complexity

- **Time:** `O(n)` - two BFS passes over `n` nodes and at most `n` edges, plus one scan.
- **Space:** `O(n)` - adjacency list, two distance arrays and the queue.

## Edge cases

- `node1 == node2`: that node wins with distance `0`.
- A path leading into a cycle: BFS marks nodes on first visit and terminates.
- A sink (`edges[i] == -1`): traversal stops there.
- Disjoint chains from the two sources: `-1`.
- A tie between two meeting nodes: the smaller index is returned because only strict improvements replace the answer.
