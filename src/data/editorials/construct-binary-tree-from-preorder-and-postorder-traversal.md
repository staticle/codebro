Reconstruct a binary tree from its preorder and postorder traversals. Values are distinct and there are at most 30 nodes, so efficiency is not the issue - the trap is assuming the tree is unique. It is not: when a node has a single child, both traversals look the same whether that child is on the left or the right. The problem accepts any valid tree, so the algorithm only needs to build one consistently.

## The key observation

Preorder visits root, then the entire left subtree, then the right; postorder visits both subtrees and the root last. So for a subtree spanning `preorder[a..b]` and `postorder[c..d]`, the root is `preorder[a]` (and `postorder[d]`), and the remaining values split into two contiguous blocks. The next preorder value, `preorder[a + 1]`, is the root of the first non-empty child subtree. Its index `i` in postorder is the last position of that same subtree, so that subtree has `m = i - c + 1` nodes.

## Approach

- Map each value in `postorder` to its index.
- Recurse on `(a, b, c, d)`:
  - If `a > b`, return `null`.
  - Create the root from `preorder[a]`; if `a == b`, it is a leaf.
  - Look up `i = pos[preorder[a + 1]]` and `m = i - c + 1`.
  - Left child: `(a + 1, a + m, c, i)`.
  - Right child: `(a + m + 1, b, i + 1, d - 1)` - `d` is the root, already used.

```text
pos = {value: index for index, value in postorder}
build(a, b, c, d):
    if a > b: return null
    root = new Node(preorder[a])
    if a == b: return root
    i = pos[preorder[a + 1]]
    m = i - c + 1
    root.left  = build(a + 1, a + m, c, i)
    root.right = build(a + m + 1, b, i + 1, d - 1)
    return root
return build(0, n - 1, 0, n - 1)
```

By induction on the segment size, the segments always describe the same subtree in the two traversals. The root is correct because it is first in preorder and last in postorder. The value `preorder[a + 1]` belongs to the first child subtree, and since subtrees are contiguous in postorder, its postorder index `i` bounds that subtree exactly, giving its size `m`. The left call gets matching preorder and postorder ranges, and the right call does too after dropping the root from postorder. When there is only one child, the code places it on the left; the other two segments are empty, and pre/post traversals cannot distinguish the two placements, so the result is still a valid answer.

## Complexity

- **Time:** `O(n)` - the index map is built once and each recursive call does constant work on disjoint segments.
- **Space:** `O(n)` for the map, the recursion stack in the worst case, and the output tree.

## Edge cases

- A single node: returned as a leaf.
- A chain: every node has one child, placed left; preorder and postorder of the result still match.
- Skewed trees in either direction.
- Values are distinct, so the index map has no collisions.
- `preorder[a + 1]` is only accessed when `a < b`, so the leaf case is handled first.
