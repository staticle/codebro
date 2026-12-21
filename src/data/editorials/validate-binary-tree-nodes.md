We are given $n$ nodes numbered $0$ to $n-1$ and, for each node, its left and right child (or $-1$). Decide whether these edges form exactly one valid binary tree. With $n$ up to $10^4$ the check must be linear-ish. The naive traps are checking only that each node has at most one parent (a cycle can still pass), checking only that one node has no parent (a disconnected cycle elsewhere can still pass), or recursing from a guessed root and overflowing the stack on a path of $10^4$ nodes.

## The key observation

A valid binary tree is characterized by three conditions: every node except the root has exactly one parent, there is no cycle, and exactly one node has no parent. Together they force connectivity - with in-degree at most one and no cycles, the structure is a forest with one root per component, so a single root means a single component containing all nodes. Union-find tracks cycles, a seen array tracks second parents, and a counter tracks roots.

## Approach

Initialize a union-find over the $n$ nodes, `seen = [false] * n`, and `roots = n`. For every node $i$ and each child $j$ in `left[i]`, `right[i]` (skipping $-1$):

1. If `seen[j]` is true, $j$ already has a parent - reject.
2. If `find(i) == find(j)`, the edge closes a cycle - reject.
3. Otherwise union the two sets, mark `seen[j] = true`, and decrement `roots`.

Finally accept iff `roots == 1`.

```text
parent = [0, 1, ..., n - 1]
seen = [false] * n
roots = n
for i in 0 .. n - 1:
    for j in (left[i], right[i]):
        if j == -1: continue
        if seen[j] or find(i) == find(j): return false
        parent[find(i)] = find(j)
        seen[j] = true
        roots -= 1
return roots == 1
```

Each accepted edge merges two distinct components and gives $j$ its first parent, so afterwards every component of the graph is a tree: no cycle was created, and each edge added a new node. `roots` counts nodes never used as a child, which is exactly the number of components. Requiring one component means all $n$ nodes belong to one tree, and in-degree at most one makes it binary. Conversely, a real binary tree has one root, no cycles, and no second parent, so it is accepted.

## Complexity

- **Time:** $O(n \alpha(n))$ - at most $2n$ edges, each with near-constant union-find operations.
- **Space:** $O(n)$ for the parent and seen arrays.

## Edge cases

- `n = 1`: no edges and one root, so `true`.
- Two separate trees, e.g. `n = 4` with both `0 -> 1` and `2 -> 3`: two roots, `false`.
- A node listed as a child twice, e.g. `n = 4, leftChild = [1,-1,3,-1], rightChild = [2,3,-1,-1]`: `seen` catches node 3's second parent.
- A cycle, e.g. `n = 2, leftChild = [1,0]`: the closing edge finds both endpoints in one set.
- A self-loop `left[i] = i`: also caught by the union-find check.
