Return every root-to-leaf path whose node values sum to `target` in a tree of up to 10,000 nodes. Two traps: recording a path as soon as the running sum matches, even at an internal node (a path must end at a leaf), and forgetting to undo the path append, which leaks a sibling's values into the next path.

## Approach

DFS with backtracking and a remaining-sum parameter.

- `dfs(node, s)` does nothing for a null node.
- Push `node.val` onto `path` and subtract it from `s`.
- If `node` is a leaf and `s == 0`, copy `path` into the answer - a copy, because `path` keeps mutating.
- Recurse into both children.
- Pop the value on the way out.

```text
dfs(node, s):
    if node == null: return
    path.push(node.val)
    s -= node.val
    if node.left == null and node.right == null and s == 0:
        ans.push(copy of path)
    dfs(node.left, s)
    dfs(node.right, s)
    path.pop()
```

On entry, `path` holds the values from the root down to `node`'s parent and `s` is `target` minus their sum. After the push and subtraction, `path` ends at `node` and `s` is `target` minus the whole path sum, so `s == 0` at a leaf means exactly that this root-to-leaf path qualifies. The DFS visits every root-to-leaf path exactly once, so every qualifying path is recorded, and the leaf test keeps partial paths out. The pop restores the invariant before the sibling call, which is why one shared path array suffices.

## Complexity

- **Time:** `O(n)` node visits plus `O(L)` for copying each reported path of length `L`; at worst `O(n · h)`.
- **Space:** `O(h)` for recursion and the path, plus the output.

## Edge cases

- Empty tree: `[]`.
- Single node equal to target: `[[v]]`.
- Target 0 on an empty tree: no empty path is reported.
- Negative values: no pruning on `s <= 0` is allowed.
- A prefix that matches mid-path is not recorded - only leaves qualify.
- Several paths sharing a prefix: the pop is what keeps them separate.
