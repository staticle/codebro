Each node is counted by its grandparent, not by itself: add a node's value exactly when the node two levels above holds an even value. With up to $10^4$ nodes, climbing from every node to locate its grandparent is wasteful, and on a chain it degenerates to $O(n \cdot h)$. The reference solution instead makes a single traversal that hands the parent's value down to each child, so every call already knows the value that decides the fate of its children.

## Approach

1. Define `dfs(u, x)`, returning the total contribution of the subtree rooted at `u`, where `x` is the value of `u`'s parent.
2. A null node contributes nothing.
3. Recurse on both children, passing `u.val` as their `x`, and add the results.
4. If `x` is even, then `u`'s parent is an even-valued grandparent of `u`'s children, so add `u.left.val` and `u.right.val` (guarding null children) to the total.
5. Return the total. Start with `x = 1`, an odd sentinel, because the root has no parent.

```text
dfs(u, x):                  # x = value of u's parent
    if u == null:
        return 0
    ans = dfs(u.left, u.val) + dfs(u.right, u.val)
    if x is even:
        if u.left:  ans += u.left.val
        if u.right: ans += u.right.val
    return ans

sumEvenGrandparent(root):
    return dfs(root, 1)
```

By induction, `dfs(u, x)` returns exactly the sum of values in `u`'s subtree whose grandparent is even, given that `x` is `u`'s parent's value. A node `v` with even grandparent `g` has a unique parent `p`, and the call at `p` receives `x = g.val`, which is even, so step 4 adds `v` once. Nothing else adds `v`, since `p` is `v`'s only parent. Nodes with an odd or missing grandparent are never added: the root's children are skipped by the odd sentinel. Every node is visited once, so the total is exact.

## Complexity

- **Time:** `O(n)` - each node is visited exactly once.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height: `O(n)` worst case for a chain, `O(log n)` when balanced.

## Edge cases

- Single node: no grandchildren, so `0`.
- Missing children: guarded before reading `.val`.
- Root with an even value: its grandchildren count, not its children.
- A chain of even values: every other node contributes.
- All values odd: every `x` is odd, so the answer is `0`.
- Values are positive, so parity is simply `x % 2 == 0`.
