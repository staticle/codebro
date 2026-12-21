A rope stores a string in a binary tree: leaves hold non-empty `val` with `len = 0`, internal nodes hold an empty `val` and `len` equal to the length of their whole subtree string, and `S[node]` is the concatenation of the children's strings. Return the `k`-th character (1-indexed) of `S[root]`. Constraints are tiny - at most `10^3` nodes and root length `10^4` - so the naive trap is not performance but semantics: treating `node.val` as meaningful on internal nodes, or confusing `len` with `val.length`.

## Approach

The reference rebuilds the string recursively and indexes it:

- `dfs(node)` returns `""` for a missing or non-object child.
- If `node.len == 0`, the node is a leaf: return `node.val`.
- Otherwise return `dfs(node.left) + dfs(node.right)`.
- Finally return `s[k-1]`, guarded by `1 <= k <= s.length`.

```text
function dfs(node):
    if node is null or not an object: return ""
    if node.len == 0: return node.val
    return dfs(node.left) + dfs(node.right)

s = dfs(root)
if k < 1 or k > length(s): return ""
return s[k - 1]
```

By structural induction, `dfs(node) = S[node]`: a leaf's string is its `val`, and an internal node's is the concatenation of its children's - exactly the definition, with missing children contributing the empty string. Since `S[root]` has length at least `k` by the constraints, `s[k-1]` is the `k`-th character. `len` is used only as the leaf test, which is valid because leaves have `len = 0` while internal nodes have `len > 0`.

## Complexity

- **Time:** `O(L · h)` worst case, where `L = S[root].length ≤ 10^4` and `h` is the tree height - each internal node copies its subtree text; `O(L log N)` for a balanced rope. A length-guided descent (compare `k` with the left subtree's length and recurse into one child) would be `O(h)`, but the reference materializes the string.
- **Space:** `O(L + h)` for the intermediate strings and recursion.

## Edge cases

- Root is a leaf: `len = 0`, and the answer is `val[k-1]`.
- `k = 1` and `k = L` are both valid.
- An internal node with only one child: the other `dfs` returns `""`.
- `node.val` is empty on internal nodes and must not be appended.
- `len` can be large while `val` is empty; `len` is not `val.length`.
- The reference returns `""` for an out-of-range `k`; the constraints exclude it.
