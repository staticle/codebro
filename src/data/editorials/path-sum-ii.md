Collect every root-to-leaf path whose node values sum to `targetSum`. Values may be negative. Up to 5000 nodes.

The naive traps are aliasing and missing backtracking. Appending the current list to the answer without copying stores a reference that later mutations empty out, so every result ends up blank. And if a value is not removed after exploring a subtree, sibling paths inherit stale entries. The reference is the standard backtracking template: mutate one shared list on the way down, copy on success, undo on the way up.

## Approach

1. Keep `ans` for the results and one working list `path`.
2. `dfs(u, s)`:
   - null returns immediately.
   - `s -= u.val`, then append `u.val` to `path`.
   - If `u` is a leaf and `s == 0`, append a **copy** of `path` to `ans`.
   - Recurse into the left and right children with the reduced remainder.
   - Pop the last value, restoring the parent's state.
3. Return `ans`.

```text
ans = []
path = []
dfs(u, s):
    if u == null: return
    s = s - u.val
    path.append(u.val)
    if u.left == null and u.right == null and s == 0:
        ans.append(copy(path))
    dfs(u.left, s)
    dfs(u.right, s)
    path.pop()

dfs(root, targetSum)
return ans
```

Invariant: on entry, `path` holds the root-to-parent path and `s` is `targetSum` minus its sum. After the update, `path` is the root-to-`u` path and `s` is the remainder. Every root-to-leaf path appears as the prefix at exactly one leaf, and it is recorded exactly when its sum matches. Both subtrees are explored and the pop restores the invariant for the caller. By induction over the tree, each valid path is copied exactly once, and no invalid one passes the leaf test. Copying makes the stored results independent of later mutation.

## Complexity

- **Time:** `O(n)` for the traversal, plus copying: each recorded path costs its length, so `O(n + P·h)` where `P` is the number of valid paths and `h` the height - `O(n^2)` in the worst case (a long spine ending in many leaves), `O(n log n)` for a balanced tree.
- **Space:** `O(h)` for recursion and the working path, plus `O(P·h)` for the output.

## Edge cases

- Empty tree: empty list.
- Single node matching: `[[val]]`.
- Negative values: no early pruning is valid.
- A path must end at a leaf - an internal node that matches exactly is not recorded.
- Distinct paths can share values; each is listed separately.
