Given a binary tree whose node values are a permutation of `1..n` and a desired preorder sequence `voyage`, we may flip any node - swap its two subtrees - and want the preorder traversal to match `voyage` using the fewest flips. Return the values of flipped nodes, or `[-1]` if it is impossible. With `n` up to 100 there are `2^n` flip subsets, so trying them all is the naive trap; a greedy walk that flips blindly is the second trap, because an impossible voyage must be detected rather than forced.

## The key observation

Preorder is root, then the entire left subtree, then the entire right subtree. After the root is consumed, the next value `voyage[i]` must be the first value of whichever subtree is visited first. Values are unique, so at most one child can match it - which means the flip decision at every node is forced, not a choice.

## Approach

1. Keep an index `i` into `voyage`, a boolean `ok`, and the list of flips.
2. `dfs(node)`: if `node` is null or `ok` is false, return. If `node.val != voyage[i]`, set `ok = false` and return. Otherwise increment `i`.
3. If the left child is null or `left.val == voyage[i]`, recurse left then right - no flip.
4. Otherwise record `node.val` as flipped and recurse right then left.
5. Return the flip list if `ok`, else `[-1]`.

```text
i = 0, ok = true, flips = []
dfs(node):
    if node == null or not ok: return
    if node.val != voyage[i]:
        ok = false; return
    i += 1
    if node.left == null or node.left.val == voyage[i]:
        dfs(node.left); dfs(node.right)
    else:
        flips.append(node.val)
        dfs(node.right); dfs(node.left)
dfs(root)
return flips if ok else [-1]
```

The DFS consumes `voyage` in preorder: each call matches its node against the next expected value. When `left.val != voyage[i]`, the next required value cannot start the left subtree, so visiting left first is impossible and flipping is the only way to make progress. When `left.val == voyage[i]`, a flip would put the wrong value next, so not flipping is the only choice. Every recorded flip is therefore necessary, which makes the flip count minimal. `ok` becomes false exactly when no child order can produce `voyage` - a node value mismatch, or a subtree that exhausts the matching values - and the whole answer then collapses to `[-1]`.

## Complexity

- **Time:** `O(n)` - each node is visited once and `i` advances once per matched node.
- **Space:** `O(h)` for the recursion stack, where `h` is the height, up to `O(n)` in a chain.

## Edge cases

- A single node that matches `voyage`: returns `[]`.
- `voyage` already equals the preorder traversal: `[]`, no flips.
- `root.val != voyage[0]`: `[-1]`.
- A node with only a right child: no flip is recorded, since `left` is null.
- A mismatch deep in a subtree: `ok` turns false and the entire answer is `[-1]`.
- The flip list may be returned in any order; this appends flips in preorder.
