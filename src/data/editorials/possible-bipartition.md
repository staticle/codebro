Given `n` people and dislike pairs, split everyone into two groups so that no disliked pair shares a group. This is exactly asking whether the graph whose edges are dislikes can be 2-colored. With `n <= 2000` and up to 10^4 edges, the trap is a greedy assignment or a plain union-find: union-find without parity merges the two endpoints into the same set, which is the opposite of what the constraint says, and checking edges one by one without propagating colors misses odd cycles.

## The key observation

A valid split is a proper 2-coloring: every dislike edge must join a color-1 person to a color-2 person. A graph admits such a coloring iff it is bipartite, i.e. has no odd cycle. A DFS that alternates colors detects a violation exactly when it reaches an edge whose endpoints already have the same color - the colors along that path have the same parity, closing an odd cycle.

## Approach

- Build an adjacency list over vertices `0..n-1` from `dislikes`, subtracting one from each endpoint.
- Keep `color` with `0` meaning unvisited, `1` and `2` the two groups.
- For every unvisited vertex, run a DFS with color `1`:
  - Set its color.
  - For each neighbor: if it has the same color, fail; if it is unvisited, recurse with `3 - color`.
- If every component passes, return `true`.

```text
g = adjacency from dislikes (0-based)
color = [0] * n
dfs(i, c):
    color[i] = c
    for j in g[i]:
        if color[j] == c: return false
        if color[j] == 0 and not dfs(j, 3 - c): return false
    return true
for i in 0..n-1:
    if color[i] == 0 and not dfs(i, 1): return false
return true
```

Whenever the DFS returns `true` for a component, every edge in it joins colors `1` and `2`: the only way to fail is finding an edge inside one color class, and every edge is examined from both ends. An edge with equal endpoint colors implies an odd cycle, so no split can satisfy it and `false` is correct. If no conflict exists, the two color classes form a valid split. Components are independent, and flipping all colors of one component preserves validity, so starting each component with color `1` is safe.

## Complexity

- **Time:** `O(n + m)` - each vertex and each dislike edge is visited a constant number of times.
- **Space:** `O(n + m)` for the adjacency list and color array.

## Edge cases

- No dislikes: `true`, any split works.
- Disconnected graph: each component is checked independently.
- A triangle: `false` - an odd cycle needs three groups.
- An even cycle: `true`.
- `n = 1`: `true` with no edges.
- Pairs are unique and `a_i < b_i`, so there are no self-loops or duplicate edges.
