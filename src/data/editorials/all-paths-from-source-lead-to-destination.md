Given a directed graph as an edge list, plus a `source` and a `destination`, decide whether every path that starts at `source` eventually ends at `destination`, with only finitely many such paths. Reaching `destination` is not enough: a path that leaves the source and then wanders into a cycle, or dies at some other sink, breaks the property. The naive trap is checking only whether `destination` is reachable - it ignores dead ends and infinite walks.

## Approach

The reference does a depth-first search with a three-state marker per node: `0` unseen, `1` currently on the recursion stack, `2` fully validated.

1. Build an adjacency list from the edges.
2. If `destination` has outgoing edges, return `false` immediately - paths are supposed to stop there.
3. `dfs(i)` returns whether every path from `i` ends at `destination`.
4. If `i` is already marked, return `true` only for state `2`; hitting state `1` means a back edge, i.e. a cycle and infinitely many paths.
5. If `i` has no outgoing edges, it is a valid endpoint only when `i == destination`.
6. Otherwise mark `i` as `1`, require `dfs(j)` for every neighbor `j`, then mark it `2` and return `true`.
7. The answer is `dfs(source)`.

```text
build g from edges
if g[destination] is not empty:
    return false

st = [0] * n
dfs(i):
    if st[i] != 0:
        return st[i] == 2
    if g[i] is empty:
        return i == destination
    st[i] = 1
    for j in g[i]:
        if not dfs(j):
            return false
    st[i] = 2
    return true

return dfs(source)
```

A node marked `2` has had every outgoing branch validated, so it can be reused without revisiting. A node marked `1` is an ancestor on the current path; reaching it again closes a cycle, and a path that goes around that cycle forever never ends at `destination`, so the answer must be `false`. A sink must be `destination` because a path ending there has nowhere else to go. Conversely, if the DFS returns `true`, every branch from every reachable node either stops at `destination` or was already proven good, and no cycle was found, so all paths are finite and end at `destination`. The up-front check on `destination`'s outgoing edges enforces that paths stop when they arrive.

## Complexity

- **Time:** \(O(n + e)\) - each node and each edge is examined once; later visits are answered from the state array.
- **Space:** \(O(n + e)\) for the adjacency list, the state array and the recursion stack, which is \(O(n)\) deep.

## Edge cases

- `source == destination` with no outgoing edges: `true` - the search is already at a sink equal to `destination`.
- `source == destination` but with outgoing edges: `false` due to the early check.
- `source` is a sink different from `destination`: `false`.
- A self-loop at any reachable node: `false`.
- Parallel edges: harmless, the neighbor is simply checked twice.
- A cycle disconnected from `source`: ignored, since the DFS never visits it.
- `destination` is unreachable and the source leads to a cycle: `false`.
