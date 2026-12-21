A root-to-leaf path in a binary tree is pseudo-palindromic when its values can be rearranged into a palindrome. A multiset can be permuted into a palindrome exactly when at most one value occurs an odd number of times - every even count pairs up on both sides, and a single odd count takes the middle. The naive trap is to test whether each path already reads the same forwards and backwards, which is far too strict: `[2,3,3]` is not a palindrome but is pseudo-palindromic. Copying full paths to every leaf and recounting values is also wasteful for a tree with up to $10^5$ nodes.

## Approach

The reference does one DFS while carrying a bitmask of parities:

1. Toggle bit `root.val` of the mask when entering a node (`mask ^= 1 << root.val`). Values are 1 to 9, so nine bits suffice.
2. If the node is a leaf, the path is pseudo-palindromic iff the mask has at most one set bit. The standard test is `(mask & (mask - 1)) == 0`, which is true for zero or one set bits.
3. Otherwise recurse into both children with the same mask and sum the results. Masks are values, so the two branches do not interfere.

```text
dfs(node, mask):
    if node is null: return 0
    mask = mask XOR (1 << node.val)
    if node.left is null and node.right is null:
        return 1 if (mask AND (mask - 1)) == 0 else 0
    return dfs(node.left, mask) + dfs(node.right, mask)

return dfs(root, 0)
```

On entry to a call, the mask describes the parities of the path from the root to the parent; after the toggle it describes the path including the node, because XOR flips a bit exactly once per occurrence. At a leaf, bit `v` is 1 iff value `v` occurs an odd number of times, so the power-of-two test is precisely the palindrome criterion. The DFS reaches every root-to-leaf path exactly once and adds 1 for each qualifying one, so the total is the number of pseudo-palindromic paths.

## Complexity

- **Time:** $O(N)$ - each node is visited once and the mask operations are constant time.
- **Space:** $O(H)$ for the recursion stack, where $H$ is the height; $H$ can be $N$ for a skewed tree.

## Edge cases

- A single node `[9]`: the mask has one bit set, so the answer is 1.
- An even-length path with all distinct values: two or more odd counts, so it is not counted.
- A path where one value repeats: its bit is cleared, leaving at most one odd count.
- Missing children are not leaves - a node counts only when both children are null.
- A very skewed tree of $10^5$ nodes can overflow a recursive stack in some languages; an explicit stack avoids that.
