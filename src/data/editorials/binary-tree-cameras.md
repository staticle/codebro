Place cameras on the nodes of a binary tree. A camera monitors its own node, its parent and its immediate children, and every node must be monitored; return the minimum number of cameras. With up to 1000 nodes, trying subsets of nodes is hopeless. The naive trap is a local greedy rule such as "always put a camera at the parent of a leaf" - it can be made to work, but the case analysis is fragile. The reference instead runs a clean three-state tree DP.

## Approach

For the subtree rooted at a node, `dfs` returns three costs:

- `a`: the node has a camera, so it and everything below is covered.
- `b`: the node has no camera but is covered by a camera in one of its children; everything below is covered.
- `c`: the node has no camera and is not covered - its parent must cover it; everything below is covered.

For a `null` child, return `a = infinity`, `b = 0`, `c = 0`: an absent child needs nothing, and it can never host a camera.

For a real node with left status `(la, lb, lc)` and right status `(ra, rb, rc)`:

- `a = 1 + min(la, lb, lc) + min(ra, rb, rc)` - the camera at the node covers both children, whatever their state.
- `b = min(la + ra, la + rb, lb + ra)` - at least one child must have a camera, and no child may be left uncovered (`c` is disallowed).
- `c = lb + rb` - if either child had a camera the node would be covered, and a child in state `c` would be uncovered, so both children must be covered without pointing a camera up.

At the root, return `min(a, b)`: the root has no parent, so state `c` is invalid there.

```text
dfs(node):
    if node is null:
        return (infinity, 0, 0)
    (la, lb, lc) = dfs(node.left)
    (ra, rb, rc) = dfs(node.right)
    a = 1 + min(la, lb, lc) + min(ra, rb, rc)
    b = min(la + ra, la + rb, lb + ra)
    c = lb + rb
    return (a, b, c)

(a, b, c) = dfs(root)
return min(a, b)
```

The three states exhaust what matters about a subtree from the parent's point of view: whether its root carries a camera (which also covers the parent), whether it is already covered, or whether it still needs coverage from above. The transitions are exactly the ways to combine children under that classification, taking the cheapest option in each case, so by induction each returned cost is minimal for its state. The final `min(a, b)` discards only the state that would require a parent the root does not have.

## Complexity

- **Time:** `O(n)` - constant work per node, no state is recomputed.
- **Space:** `O(h)` recursion stack, `O(n)` in the worst case for a chain.

## Edge cases

- Single node: `a = 1`, `b = infinity`, so the answer is 1.
- Two-node chain: the root is covered by the leaf's camera, answer 1.
- Three-node chain: one camera at the middle covers all three.
- Leaf: `a = 1`, `b = infinity`, `c = 0` - it needs either a camera or its parent.
- A child in state `c` forces the parent to take a camera, which is why `b` excludes `c`.
- A 1000-node skew tree: deepest recursion allowed by the constraints.
