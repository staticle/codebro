A star graph is a center node plus any subset of its incident edges, and its sum is the total value of the nodes it touches. Given node values (possibly negative), the edge list and a limit `k`, return the largest star sum using at most `k` edges. The naive trap is to enumerate subsets of neighbors - exponential - or to blindly add the `k` largest neighbor values even when they are negative. Another misreading is assuming the star must use exactly `k` edges: it may use fewer, down to just the center.

## The key observation

For a fixed center, the only decision is which neighbors to include. Including a neighbor with a non-positive value can never help - dropping it keeps the star valid and does not decrease the sum. So only positive-valued neighbors are worth considering, and among those we should take the at most `k` largest, since the limit is an upper bound, not a requirement.

## Approach

Build an adjacency structure that stores neighbor values rather than node ids: for each edge `(a, b)`, append `vals[b]` to `a`'s list only if `vals[b] > 0`, and symmetrically append `vals[a]` to `b`'s list only if positive. Sort each list descending. Then for every node `i`, sum `vals[i]` with the first `min(k, len(list))` entries and keep the maximum.

```text
g = [[] for each node]
for (a, b) in edges:
    if vals[b] > 0: g[a].push(vals[b])
    if vals[a] > 0: g[b].push(vals[a])
for each list in g: sort descending
ans = -infinity
for i in 0..n-1:
    s = vals[i]
    for j in 0..min(k, len(g[i]))-1:
        s += g[i][j]
    ans = max(ans, s)
return ans
```

For center `i`, `g[i]` holds exactly the positive neighbor values, sorted. Any star centered at `i` is `vals[i]` plus a subset of at most `k` of these values (negative or zero neighbors are never beneficial), and that subset's sum is maximized by the prefix of the sorted list. So the inner loop computes the best star for center `i`, and the outer maximum is the best over all centers. Every candidate is a realizable star, so no overestimate is possible either.

## Complexity

- **Time:** $O(n + m + \sum d_i \log d_i) = O(n + m \log m)$ - building the lists is linear, and sorting all of them costs at most sorting $2m$ entries.
- **Space:** $O(n + m)$ - the positive-neighbor lists.

## Edge cases

- `k = 0`: every star is just its center, so the answer is `max(vals)`.
- All values negative: the best star is the single largest (least negative) node.
- Isolated node: its list is empty and its own value is a candidate.
- `k` larger than a node's degree: all positive neighbors are included.
- Neighbors with value 0: excluded, since they add nothing.
- `n = 1`: the single node is the answer.
- Large `k`: the `min` with the list length prevents overrunning.
