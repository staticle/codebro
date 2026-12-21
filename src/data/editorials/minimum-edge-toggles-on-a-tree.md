A tree carries node colors `start` and `target`; one operation picks an edge and flips both endpoints. Return the edge indices, in increasing order, forming a minimum-length sequence of operations that turns `start` into `target`, or `[-1]` if impossible. With `n` up to 10^5, searching over subsets of edges is hopeless - the tree structure has to force the answer.

## The key observation

Root the tree anywhere. Toggling an edge twice cancels, so a minimum solution uses each edge at most once; and once the subtree below a child is resolved, the only remaining edge that can fix that child is the edge to its parent. Every edge is therefore forced: toggle it exactly when its child is still unbalanced.

## Approach

Build an adjacency list carrying edge indices. Run a post-order DFS from node 0: a node starts unbalanced if `start[a] != target[a]`; for each child whose DFS returns "unbalanced", append the connecting edge index and flip the node's own parity. The root's returned parity decides between `[-1]` and the sorted answer.

```text
adjacency: list of (neighbor, edgeIndex) per node
def dfs(a, parent):
    rev = start[a] != target[a]
    for (b, i) in adj[a] with b != parent:
        if dfs(b, a):
            ans.append(i)
            rev = not rev
    return rev
if dfs(0, -1): return [-1]
return sorted(ans)
```

By induction on subtrees, the edges inside a child's subtree are the unique choices for fixing that subtree - the child is fixed by subtree edges plus its parent edge, and the parent edge cannot help the subtree itself - so the parent edge must be toggled exactly when the child returns unbalanced, and toggling it flips both the child and the parent, which is precisely the parity flip of `rev`. Every edge of the tree is decided exactly once this way, so the collected set is the only feasible solution and hence the minimum; sorting produces the required increasing order. If the root is still unbalanced after its subtree, no edge remains to fix it and the instance is impossible.

## Complexity

- **Time:** `O(n log n)` - linear DFS plus one sort.
- **Space:** `O(n)` for the adjacency list, the answer, and the recursion stack.

## Edge cases

- Colors already matching: no edge is toggled, return the empty list.
- Imbalance reaching the root with no edge left to assign: return `[-1]`, a single element.
- The parent check keeps the DFS from walking an edge backwards.
- DFS discovery order is not index order; the final sort is what satisfies the output rule.
- `n = 2`: the single edge is either used once or the instance is impossible.
