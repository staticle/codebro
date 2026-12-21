The tree is rooted at node `0`, and we need the largest subtree whose nodes all share one color, with up to `5 * 10^4` nodes. The naive trap is to collect each subtree explicitly (or run a fresh traversal from every node): the whole tree is `O(n)` per candidate, so the total is `O(n^2)` and blows up on a path-shaped tree.

## The key observation

Monochromaticity is compositional: subtree `v` is monochromatic exactly when every child subtree is monochromatic *and* every child has the same color as `v`. That predicate can be evaluated bottom-up in one post-order pass, together with the subtree size, so each node is visited once.

## Approach

- Build an adjacency list for the `n = len(edges) + 1` nodes.
- Initialize `size[v] = 1` for every node.
- Run `dfs(v, parent)`:
  - `ok = true`.
  - For every neighbor `u != parent`: recurse to `t = dfs(u, v)`, then `ok = ok && t && colors[u] == colors[v]` and `size[v] += size[u]`.
  - If `ok`, update `ans = max(ans, size[v])`.
  - Return `ok`.
- Start at `dfs(0, -1)` and return `ans`.

```text
dfs(v, parent) -> bool:
    ok = true
    for u in graph[v] where u != parent:
        childOk = dfs(u, v)
        ok = ok and childOk and (colors[u] == colors[v])
        size[v] += size[u]
    if ok: ans = max(ans, size[v])
    return ok
```

The invariant is: when `dfs(v, parent)` returns, `size[v]` is the number of nodes in `v`'s subtree and the return value is true exactly when every node in that subtree has color `colors[v]`. For a leaf both hold trivially. For an internal node, `childOk` guarantees each child subtree is uniform in the child's color; comparing that color to `colors[v]` extends uniformity to `v`, and requiring it for all children covers the whole subtree. Sizes add up the same way. Since `ok` is exact, `ans` is the maximum size over precisely the monochromatic subtrees.

## Complexity

- **Time:** `O(n)` - each node and each edge is processed once.
- **Space:** `O(n)` for the adjacency list and the recursion stack (which is `O(n)` on a path).

## Edge cases

- `n = 1` (empty `edges`): the single node is a subtree of size `1`.
- Every node has the same color: the root's subtree wins with `n`.
- A star with mixed leaf colors: no subtree larger than one node is uniform, so the answer is `1`.
- Color values reach `10^5`, but only equality is ever tested, so they can be used as-is.
- Deep paths can exceed a language's recursion limit; an explicit stack with the same post-order logic is the iterative fallback.
