`nodes[i] = [id, parentId]` describes a binary tree, and the array claims to be its preorder: visit a node, then its whole left subtree, then its whole right subtree. The necessary condition "a parent appears before its children" is not sufficient - a node from one subtree can be interleaved with another subtree - so the reference replays the traversal and checks the order element by element. `n` can be $10^5$.

## The key observation

In a preorder, the next entry after a node is the first entry of its left subtree, and each subtree occupies a contiguous segment. At every step of a correct traversal, the next unconsumed array entry must be exactly the node currently being visited. One pointer `k` into `nodes` can therefore validate the entire traversal.

## Approach

Group child ids by parent, preserving array order: `g[parent]` receives `id` as it is encountered, so the first child listed is the left child. Then `dfs(i)` checks `nodes[k][0] == i`, consumes it (`k += 1`), and recurses into `g[i]` in order, failing as soon as one call returns false. The answer is `dfs(nodes[0][0]) and k == n`: the second check rejects arrays whose first element is not the root (the root's subtree would not cover everything) or that contain leftovers.

```text
g = map from parent to list of children, in array order
k = 0
dfs(i):
    if i != nodes[k][0]: return false
    k += 1
    for each child j in g[i]:
        if not dfs(j): return false
    return true
return dfs(nodes[0][0]) and k == n
```

Correctness is by induction: `dfs(i)` returns true exactly when `nodes[k..]` begins with a valid preorder of the subtree rooted at `i`. If the next entry is not `i`, no preorder of that subtree can start there. Otherwise `i` is consumed and the children must follow, each subtree fully and in order - which is precisely what the recursive calls check. When the root's call succeeds with `k == n`, the whole array is the preorder of the tree; if `nodes[0]` is not the root, its subtree cannot contain the root, so `k < n` and the check fails.

## Complexity

- **Time:** $O(n)$ - each node is visited once and each parent list is scanned once.
- **Space:** $O(n)$ for the adjacency map and the recursion stack.

## Edge cases

- `[[0, -1]]`: returns `true`.
- Root not first: returns `false`, caught by `k == n`.
- Interleaved children (the second example): returns `false` on the first mismatch.
- A skipped subtree: some node is never consumed, so `k < n` and the answer is `false`.
- A node listed before its parent: the traversal order cannot match, so it fails.
- A degenerate chain recurses `n` levels deep, which matters for Python's recursion limit; the iterative alternative is an explicit stack.
