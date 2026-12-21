`invocations` is a directed graph on `n` methods; the buggy method `k` makes every method reachable from it suspicious. The suspicious group may only be removed if no method outside the group invokes any method inside it - otherwise nothing is removed at all. With `n` up to `10^5` and up to `2 * 10^5` edges, reachability and the outside-caller check must be linear. The naive trap is to return the complement of the reachable set without checking callers: in `n = 4, k = 1, invocations = [[1,2],[0,1],[3,2]]`, method 3 invokes suspicious method 2, so all four methods must remain.

## Approach

Build two adjacency lists: `g[a]` for methods invoked by `a`, and `f` with both directions of every invocation (undirected). First mark `suspicious` with a DFS from `k` following `g`. Then scan all nodes: for every node that is neither suspicious nor visited, walk its undirected component with a second DFS, marking nodes visited and clearing their suspicious flag. Return the nodes whose flag is still false, in increasing order.

```text
g = forward adjacency; f = undirected adjacency
suspicious = [False] * n
dfs_mark(k)                     # follows g
vis = [False] * n
for i in 0 .. n-1:
    if not suspicious[i] and not vis[i]:
        clear(i)                # follows f
return [i for i in 0 .. n-1 if not suspicious[i]]

clear(i):
    vis[i] = True
    for j in f[i]:
        if not vis[j]:
            suspicious[j] = False
            clear(j)
```

The suspicious set is exactly the set reachable from `k`, so it is connected in the undirected graph: every member lies on a path from `k`. A removal is illegal exactly when an edge `u -> v` has `u` outside and `v` inside, and any out-neighbor of a suspicious node is itself suspicious (it is reachable), so such an edge is exactly an undirected connection between the suspicious set and the outside. If none exists, no outside walk enters the set and every flag stays set; if one exists, the walk from `u` enters the set and clears it entirely, because the set is connected - matching the rule that then nothing is removed. Nodes outside are never flagged, so the final filter is the complement of the removed group.

## Complexity

- **Time:** `O(n + m)` - three traversals, each node and edge visited a constant number of times.
- **Space:** `O(n + m)` - two adjacency lists plus flags.

## Edge cases

- `k` invokes nothing: only `k` is suspicious, and it is removed if nobody invokes it.
- No invocations: only `k` is removed (`n = 1` gives `[]`).
- `k` reaches every method: everything is removed, answer `[]`.
- A suspicious cycle with an outside caller: nothing is removed.
- Isolated methods outside the group are untouched.
