Given a tree rooted at node 0 and a lowercase label per node, return for each node how many nodes in its subtree share its label. With `n` up to $10^5$, the naive trap is, for each node, scanning its whole subtree: that is $O(n^2)$ and degenerates on a chain. Another common attempt is merging a 26-entry label map bottom-up at every node, which is correct but copies maps constantly. The reference avoids both by running a single DFS over the tree while keeping one global label counter.

## Approach

Build an adjacency list from the edges. Run a depth-first search from the root 0, passing the parent so the undirected edge back is skipped. Maintain `cnt`, a counter over the 26 possible labels of nodes visited so far. On entering node `i`, first subtract the current `cnt[labels[i]]` from `ans[i]`, then increment `cnt[labels[i]]`. Recurse into every child. On leaving `i`, add `cnt[labels[i]]` to `ans[i]`. The subtraction and addition bracket the whole subtree, so their difference is the number of nodes in that subtree carrying the label.

```text
g = adjacency list of edges
cnt = counter for 26 labels, initially 0
ans = [0] * n
dfs(i, parent):
    c = labels[i]
    ans[i] -= cnt[c]
    cnt[c] += 1
    for j in g[i]:
        if j != parent:
            dfs(j, i)
    ans[i] += cnt[c]
dfs(0, -1)
return ans
```

The invariant is that after any DFS call completes, `cnt[c]` equals the number of visited nodes with label `c`. A depth-first traversal visits exactly the subtree of `i` between the entry and the exit of `dfs(i)`, and nothing outside it. Hence `cnt_after(c) - cnt_before(c)` counts subtree nodes with label `c`, and for `c = labels[i]` that is exactly `ans[i]`, because the node itself is included through the increment on entry. The parent check prevents walking back up the tree.

## Complexity

- **Time:** $O(n)$ - each node and edge is visited once, and counter operations are constant time.
- **Space:** $O(n)$ for the adjacency list and the recursion stack (up to `n` on a chain), plus $O(1)$ for the counter and answer array.

## Edge cases

- `n = 1` with no edges: the DFS returns `[1]`.
- A chain: recursion depth reaches `n`, so runtimes with a low recursion limit need an iterative DFS or a raised limit.
- All labels equal: `ans[i]` is the subtree size of `i`.
- Leaves: each gets 1, since only itself matches.
- The root has no parent, so `-1` is passed and never matches a node.
- Mixed labels such as `"abaedcd"` are handled by the shared counter without any per-node merging.
