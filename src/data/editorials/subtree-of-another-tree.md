Given the roots of two binary trees `root` and `subRoot`, decide whether some subtree of `root` has the same structure and node values as `subRoot`. `root` has up to 2000 nodes and `subRoot` up to 1000. The naive trap is comparing only values along a traversal, or checking only the root: a subtree match is structural, and an equal value at one node says nothing about the shape below it. A second trap is re-walking `subRoot` from scratch for every candidate without keeping the comparison honest about `null` children.

## Approach

The reference splits the job into two recursions.

`same(p, q)` checks whether two trees are identical:

1. If either node is `null`, return whether they are the same node (`p == q`), so two `null`s match and one `null` never matches a real node.
2. Otherwise compare values, then require `same` on the left children and on the right children.

`isSubtree(root, subRoot)` checks whether a match starts anywhere:

1. If `root` is `null`, no subtree remains: return `false`.
2. Return `same(root, subRoot)` - a match rooted here - or `isSubtree` on the left child, or `isSubtree` on the right child.

```text
same(p, q):
    if p == null or q == null: return p == q
    return p.val == q.val
       and same(p.left, q.left)
       and same(p.right, q.right)

isSubtree(root, subRoot):
    if root == null: return false
    return same(root, subRoot)
        or isSubtree(root.left, subRoot)
        or isSubtree(root.right, subRoot)
```

`same` is correct by induction on the smaller of the two trees' heights: the base case handles `null`, and the step requires equal values plus identical children, which is exactly structural equality. `isSubtree` visits every node of `root`. It is sound because it returns `true` only when `same` confirms an exact match at some node, and that node's subtree is by definition a subtree of `root`. It is complete because if `subRoot` matches the subtree rooted at some node `v`, the traversal eventually visits `v` and `same(v, subRoot)` is true. A single-node `root` is also a subtree of itself, which the root-level `same` covers.

## Complexity

- **Time:** $O(|root| \cdot |subRoot|)$ in the worst case - each of up to $|root|$ nodes may trigger a full comparison, though mismatches usually cut it short.
- **Space:** $O(h_{root})$ stack for the outer recursion, plus $O(h_{sub})$ for `same`; a skewed tree makes that $O(|root|)$.

## Edge cases

- `subRoot` equals `root`: the first `same` call succeeds.
- `subRoot` is a single node: the problem reduces to searching for that value.
- Many duplicate values in `root`: `same` rejects mismatching shapes, so a false positive is impossible.
- `subRoot` deeper or larger than `root`: no node can match and the answer is `false`.
- A skewed `root`: recursion depth reaches 2000, which is fine for the given limits but worth noting for stack-limited runtimes.
