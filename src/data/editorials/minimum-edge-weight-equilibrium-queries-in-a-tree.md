For one path, equalizing the edge weights is easy to reason about: pick a target weight `w`; every edge not already `w` must be changed once, and edges already `w` need nothing. So the cost is the path length minus the maximum frequency of any weight on the path. The difficulty is answering that for up to `2 * 10^4` paths - walking each path is `O(n)` per query and too slow. Weights are only `1..26`, which makes per-node prefix counts affordable.

## The key observation

Root the tree at 0. For each node keep its depth and, for each of the 26 weights, how many edges of that weight lie on the root-to-node path. Then for `u`, `v` with `lca`:

- path length = `depth[u] + depth[v] - 2 * depth[lca]`
- count of weight `w` on the path = `cnt[u][w] + cnt[v][w] - 2 * cnt[lca][w]`

The `lca` comes from binary lifting in `O(log n)`.

## Approach

BFS from 0 fills `parent`, `depth`, the `up` table and the count rows: a child copies its parent's row and increments the incoming edge's weight. For a query, lift the deeper node to the same depth, then jump both nodes while their ancestors differ; the `lca` is the parent of where they stop. Take the maximum path count over the 26 weights and return `length - max`.

```text
root tree at 0; BFS sets parent, depth, up[j][node], cnt[node][weight]
for query (u, v):
    x, y = u, v
    if depth[x] < depth[y]: swap(x, y)
    lift x by depth[x] - depth[y]
    for j from high bit to 0:
        if up[j][x] != up[j][y]: x, y = up[j][x], up[j][y]
    if x != y: x = parent[x]
    lca = x
    mx = max over w of cnt[u][w] + cnt[v][w] - 2 * cnt[lca][w]
    return depth[u] + depth[v] - 2 * depth[lca] - mx
```

The root-path counts telescope: edges on root-to-`lca` appear in both `cnt[u]` and `cnt[v]` and are subtracted twice, leaving exactly the path edges. For a fixed target weight the cost is the number of non-target edges, so choosing the most frequent weight minimizes it - exactly what the last two lines compute. The lifting is the standard LCA: equalize depths, climb while ancestors differ, then step once more.

## Complexity

- **Time:** `O(n (log n + 26))` preprocessing, `O(log n + 26)` per query.
- **Space:** `O(n (log n + 26))` for the ancestor table and count rows.

## Edge cases

- `u == v`: the path is empty, so the answer is 0.
- Every edge on the path shares one weight: `max` equals the length, answer 0.
- `n == 1`: a single node; every query is `(0, 0)`.
- Weight `w` is stored at index `w - 1`; the arrays have 26 slots.
- Lifting loops run from the highest bit down, and `x` moves to `parent[x]` only when `x != y` after the climb.
