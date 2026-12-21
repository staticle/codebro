Decide whether some path from the root to a leaf sums to `targetSum`. Values may be negative, and the path must end at a leaf. Up to 5000 nodes.

Two traps. First, checking the running sum at any node: a prefix can equal the target while the path continues, so only a leaf may conclude. Second, the empty tree: with `targetSum = 0` a careless base case returns true, but there is no path at all.

## Approach

1. `dfs(u, s)`:
   - null returns false.
   - `s -= u.val`.
   - If `u` is a leaf (both children null), return `s == 0`.
   - Otherwise return `dfs(left, s) or dfs(right, s)`.
2. Answer `dfs(root, targetSum)`.

```text
dfs(u, s):
    if u == null: return false
    s = s - u.val
    if u.left == null and u.right == null: return s == 0
    return dfs(u.left, s) or dfs(u.right, s)

return dfs(root, targetSum)
```

Invariant: `dfs(u, s)` is true iff some path from `u` down to a leaf within its subtree sums to `s`. For a leaf the only candidate is the node itself, so the test is `u.val == s`, i.e. the reduced remainder is zero. For an internal node, every downward path starts at `u` and continues into exactly one child, so one exists iff the reduced remainder works in the left or the right subtree. Induction on subtree height proves the invariant, and the root call answers the original question. The null case is false because there is no leaf to end a path - which also handles the empty tree.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` recursion depth, `O(n)` in the worst case. No pruning is safe because values can be negative.

## Edge cases

- Empty tree: false even when `targetSum` is 0.
- Single node: true iff its value equals the target.
- Negative values: the running sum can go up and down, so early cutting on sign is invalid.
- A prefix that matches the target on an internal node: rejected unless a deeper leaf also matches.
