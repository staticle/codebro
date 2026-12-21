Tasks form a tree rooted at 0, given by directed edges `[parent, child]`. A leaf's finish time is its `baseTime`; an internal task's is `latest + ownDuration`, where `earliest` and `latest` are the minimum and maximum finish times among its children and `ownDuration = (latest - earliest) + baseTime[i]`. Return the root's finish time. With `n <= 10^5`, the trap is processing tasks in index order: a child's index can be smaller than its parent's, so the array order is not a valid traversal — the evaluation must follow the tree.

## Approach

Build directed child lists from the edges. Then run a postorder DFS from node 0: a node with no children returns `baseTime[i]`; otherwise recurse into every child, tracking `earliest` (the minimum) and `latest` (the maximum) of the returned values, and return `latest + (latest - earliest) + baseTime[i]`.

```text
g = [[] for _ in range(n)]
for (u, v) in edges: g[u].append(v)
dfs(i):
    if g[i] is empty: return baseTime[i]
    earliest = +infinity; latest = -infinity
    for j in g[i]:
        a = dfs(j)
        earliest = min(earliest, a)
        latest = max(latest, a)
    return latest + (latest - earliest) + baseTime[i]
return dfs(0)
```

Correctness: a node's finish time depends only on its children's finish times, so bottom-up evaluation is well-founded. In a tree, DFS from the root visits every node exactly once, and a node is visited only after all of its children have returned, so `earliest` and `latest` aggregate exactly the children's values when the node's own formula is applied; leaves match the base case by definition. The root's returned value is the requested finish time.

## Complexity

- **Time:** `O(n)` — each node and edge is processed once.
- **Space:** `O(n)` for the adjacency lists and the recursion stack.

## Edge cases

- `n = 1`: the root is a leaf, so the answer is `baseTime[0]`.
- A chain of length `10^5`: recursion depth equals the tree height; deep chains can exhaust the call stack in recursive languages, so convert to an explicit iterative postorder if needed.
- Finish times are guaranteed below `2^53`, so double or 64-bit arithmetic is exact throughout.
- Nodes with many children: only the minimum and maximum matter, so child order is irrelevant.
- Edges are given parent-first; the reverse direction is never traversed, and the input is guaranteed to be a valid tree, so no cycle handling is needed.
