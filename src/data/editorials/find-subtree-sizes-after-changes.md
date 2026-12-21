We are given a tree rooted at `0`, a label `s[i]` per node, and a simultaneous reparenting: every node `x >= 1` moves under its closest ancestor with the same label, if such an ancestor exists. We must return the subtree size of every node in the final tree. With $n \le 10^5$ the trap is rebuilding the tree naively: walking up from every node to find a same-label ancestor is $O(n^2)$ on a chain, and reparenting one node at a time would let earlier moves change the answer for later nodes, even though the changes are defined simultaneously on the original tree.

## The key observation

The target for `x` depends only on the original root-to-`x` path. During a DFS of the original tree, keep for each character a stack of the nodes on the current path carrying it. After pushing `x`, its closest same-label proper ancestor is simply the second entry from the top. Subtree sizes then need no rebuilt tree at all: process nodes in post-order and add each finished subtree into its new parent (or its original parent when no move happened), because every final edge points to an ancestor in the original tree.

## Approach

Build children lists from `parent`. In `dfs(i, fa)`, initialize `ans[i] = 1`, push `i` onto the stack of `s[i]`, and recurse into the children. Afterwards take `k = fa`, but if the stack holds more than one entry take the one below the top instead. If `k != -1`, add `ans[i]` to `ans[k]`. Finally pop `i` from the stack.

```text
g = children adjacency from parent
d = map from character to stack
ans = [0] * n

dfs(i, fa):
    ans[i] = 1
    d[s[i]].push(i)
    for j in g[i]:
        dfs(j, i)
    k = fa
    if len(d[s[i]]) > 1:
        k = d[s[i]][-2]
    if k != -1:
        ans[k] += ans[i]
    d[s[i]].pop()

dfs(0, -1)
return ans
```

During `dfs(i)` the stack `d[c]` holds exactly the nodes labelled `c` on the current root-to-`i` path, in increasing depth order, so `d[s[i]][-2]` is precisely the closest same-label proper ancestor and the fallback `fa` is the original parent when none exists. Post-order guarantees `ans[i]` already contains every descendant of `i` in the final tree before it is added upward, so by induction each `ans[k]` equals the final subtree size of `k` once the DFS leaves it. Every node is added to exactly one parent, so the root ends at `n`.

## Complexity

- **Time:** `O(n)` - each node and edge is visited once, and each node is pushed and popped once.
- **Space:** `O(n)` for children lists, character stacks and the answer; recursion depth can reach `n` on a chain.

## Edge cases

- `n = 1`: the root never moves, answer `[1]`.
- All labels equal: each node's closest same-label ancestor is its parent, so nothing changes.
- No repeated labels: no node moves, and the answer is the original subtree sizes.
- A moved node whose descendants also move: sizes still flow up the final edges, because aggregation happens after children finish.
- A deep chain needs an explicit stack or a raised recursion limit in languages with limited recursion depth.
