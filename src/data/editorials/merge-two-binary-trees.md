Overlay two binary trees: where both trees have a node at the same position, sum the values; where only one has a node, keep that subtree as it is. Both trees have at most 2000 nodes, so any traversal is fast - the difficulty is structural. The naive traps are trying to merge level by level with two differently shaped queues (matching nodes by position becomes bookkeeping), or copying every non-overlapping subtree when the merge could simply reuse it. The recursive formulation avoids both: the merge of two child pairs is independent of everything else.

## Approach

Define `merge(a, b)` on a pair of nodes:

- If `a` is null, return `b` - nothing to overlay, so the whole second subtree survives.
- If `b` is null, return `a` - symmetrically.
- Otherwise both exist: create a node with value `a.val + b.val`.
- Recursively merge their left children and their right children, and attach the results.
- Return the new node.

```text
merge(a, b):
    if a is null: return b
    if b is null: return a
    node = Node(a.val + b.val)
    node.left  = merge(a.left,  b.left)
    node.right = merge(a.right, b.right)
    return node
```

The two base cases are also what makes the recursion terminate early: once one side is null, the entire remaining subtree of the other side is returned in constant time, so no work is spent below the overlap. The reference implementations differ only in representation - one allocates a fresh node, another mutates the first tree's node and returns it - but both follow exactly this recurrence.

The invariant is that `merge(a, b)` returns a tree that equals the overlay of the subtrees rooted at `a` and `b`. Prove it by structural induction. If `a` is null the overlay of nothing with `b` is `b`, and similarly for `b` null. If both exist, the overlay's root is the sum, and its left and right subtrees are the overlays of the corresponding children - exactly what the recursive calls return by induction. Applying this at the two roots gives the merged tree.

## Complexity

- **Time:** `O(min(m, n))` calls in the worst case, where `m` and `n` are the node counts - each call handles one overlapping pair, and non-overlapping subtrees are attached in `O(1)`.
- **Space:** `O(h)` recursion stack, where `h` is the height of the overlapping region; worst case `O(min(m, n))` for a skewed tree.

## Edge cases

- Both trees empty: returns null.
- One tree empty: returns the other tree unchanged (shared, not copied - the caller must not mutate both).
- Different shapes: a node with no counterpart simply keeps its subtree.
- One child missing on either side: the base case handles each child pair independently.
- Negative values: addition is unchanged, and no sentinel value is involved.
- Very deep skewed trees: recursion depth reaches 2000, which is fine in typical runtimes but worth knowing.
