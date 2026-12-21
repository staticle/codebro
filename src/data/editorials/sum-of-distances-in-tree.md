Given a tree with up to `3 * 10^4` nodes, return for every node the sum of its distances to all nodes. The obvious solution runs a traversal from each node, which is `O(n^2)` - around `9 * 10^8` edge visits at the limit - and is the trap. The structure that saves us is that answers for adjacent nodes differ in a way determined only by subtree sizes, so two linear passes suffice.

## The key observation

Root the tree at `u` and let `v` be a child with subtree size `size[v]`. Moving the root from `u` to `v` shortens the distance to each of the `size[v]` nodes in `v`'s subtree by one and lengthens the distance to the other `n - size[v]` nodes by one. Hence $ans[v] = ans[u] - size[v] + (n - size[v])$.

## Approach

- Build the adjacency list from `edges`.
- First DFS from node `0`: carry the depth `d`, add it to `ans[0]`, set `size[i] = 1`, recurse into children `j != parent`, and add each child's size back into `size[i]`. Afterwards `ans[0]` is the sum of distances from `0`, and `size` holds subtree sizes for the root at `0`.
- Second DFS from node `0` with its known answer `t`: set `ans[i] = t` and recurse into each child `j` with `t - size[j] + (n - size[j])`.
- Return `ans`.

```text
g = adjacency(edges)
ans = [0] * n
size = [0] * n

dfs1(i, parent, d):
    ans[0] += d
    size[i] = 1
    for j in g[i] if j != parent:
        dfs1(j, i, d + 1)
        size[i] += size[j]

dfs2(i, parent, t):
    ans[i] = t
    for j in g[i] if j != parent:
        dfs2(j, i, t - size[j] + n - size[j])

dfs1(0, -1, 0)
dfs2(0, -1, ans[0])
return ans
```

`dfs1` is a standard post-order: each `size[i]` ends as the number of nodes in the subtree rooted at `i`, and `ans[0]` accumulates every node's depth, which is its distance from `0`. The reroot formula is exact because the nodes split into `v`'s subtree and its complement, and only those two groups change distance, by `-1` and `+1`. `dfs2` starts from a correct value at the root and applies an exact relation along every edge, so by induction every node receives its correct sum.

## Complexity

- **Time:** `O(n)` - each DFS visits every node and edge once.
- **Space:** `O(n)` for the adjacency list, the two arrays and the recursion stack.

## Edge cases

- `n = 1`: no edges, answer `[0]`.
- `n = 2`: both answers are `1`.
- A path is the worst case for recursion depth (`n` levels); raise the interpreter's recursion limit or convert the DFS to an explicit stack.
- A star: the center has sum `n - 1`, each leaf has `1 + 2(n - 2)`.
- Edge order and node labels do not matter; any root works.
