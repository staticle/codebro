A binary tree with `n` nodes and unique values is queried `m` times: remove the subtree rooted at `queries[i]` and report the height (in edges) of what remains. The queries are independent. Recomputing the height per query is $O(mn)$ - too slow with both up to $10^5$. The reference precomputes subtree heights once, then propagates, for every node, the best height available outside its subtree, answering each query in $O(1)$.

## The key observation

After removing the subtree of $u$, the longest path from the root must branch off at some ancestor $a$ of $u$ and continue into a sibling subtree. So it is enough to know, for each node, the deepest alternative `rest` accumulated from its ancestors: $\text{rest}(u) = \max_a (\text{depth}(a) + \text{height}(\text{sibling on the path}))$, where `height` counts nodes on the longest downward path and `depth` is in edges. The answer for $u$ is exactly `rest(u)`.

## Approach

1. Bottom-up, compute `d[u]`, the height in nodes of the subtree at `u` (`0` for a missing child).
2. Top-down, carry `(depth, rest)`. On entering $u$ at depth $d_u$ (edges), record `res[u] = rest`. For the left child, the alternative path can also go through the right sibling: `rest' = max(rest, d_u + d[u.right])`; symmetrically for the right child.
3. Answer each query by lookup.

```text
height(u):
    if u is null: return 0
    return 1 + max(height(u.left), height(u.right))

res = array of size n + 1
dfs(u, depth, rest):
    if u is null: return
    depth += 1
    res[u.val] = rest
    dfs(u.left,  depth, max(rest, depth + height(u.right)))
    dfs(u.right, depth, max(rest, depth + height(u.left)))

dfs(root, -1, 0)
return [res[q] for q in queries]
```

The invariant is that `rest` at $u$ equals the height of the tree after deleting $u$'s subtree. It holds at the root (`0`, and removing the root is never queried). If it holds for a parent at depth $d$, the child's alternatives are the parent's own `rest` or a path through the sibling: $d$ edges down to the parent, one to the sibling, then `height(sibling) - 1` below it - total $d + \text{height(sibling)}$, exactly the value passed down. Induction gives the result for every node, and queries are answered independently because the tree is never modified.

## Complexity

- **Time:** $O(n)$ preprocessing plus $O(1)$ per query.
- **Space:** $O(n)$ for heights and answers.

## Edge cases

- Removing a leaf: only its own path disappears; `rest` still accounts for the rest of the tree.
- A skewed tree: heights are $1, 2, \dots$ and `rest` remains the maximum over ancestors.
- The deepest path not through the removed subtree: `rest` keeps it via `max`.
- Repeated queries: the same precomputed answer is returned.
- Single child: the missing sibling contributes height `0`, so the sibling term may still lose to `rest`.
