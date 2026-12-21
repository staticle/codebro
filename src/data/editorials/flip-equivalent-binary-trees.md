Two binary trees are flip equivalent when some sequence of swapping a node's left and right subtrees can turn one tree into the other. We are given two roots and must answer yes or no. The trap is comparing traversal orders: a flip at a node exchanges whole subtrees, so in-order and level-order sequences are not invariant and do not decide the question, while enumerating every combination of flips is exponential. The constraint that saves us is that each tree has unique node values: a node in one tree can only ever be matched with the one node of the same value in the other.

## Approach

Recurse over a pair of nodes `(a, b)` with the entry point `flipEquiv`:

- If `a` and `b` are both null, the pair matches: return true.
- If exactly one is null, or their values differ, no flip can fix a mismatch at this position: return false.
- Otherwise the roots agree, and there are exactly two ways to align the children: unflipped, requiring `a.left` with `b.left` and `a.right` with `b.right`, or flipped, requiring `a.left` with `b.right` and `a.right` with `b.left`. Return true if either alignment holds, recursing on both pairs of the chosen alignment.

```text
dfs(a, b):
    if a == null and b == null: return true
    if a == null or b == null: return false
    if a.val != b.val: return false
    same = dfs(a.left, b.left) and dfs(a.right, b.right)
    crossed = dfs(a.left, b.right) and dfs(a.right, b.left)
    return same or crossed
```

The argument is induction on the height of the paired subtrees. If two nodes have different values or only one exists, no sequence of child swaps changes that, so returning false is sound. If they agree, any flip sequence acts at this node either an even number of times, leaving children aligned directly, or an odd number, aligning them crossed; the two recursive calls cover exactly these cases. Flips deeper inside are handled by the recursion, and because subtrees are independent, the conjunction for each alignment is correct. Unique values mean the recursive matching never has to consider a different pairing.

## Complexity

- **Time:** `O(n)` where `n` is the number of nodes - each recursive pair either mismatches in constant time or matches equal values, and equal-valued pairs are unique per tree, so the work is proportional to the matching nodes.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height; `O(n)` in the worst case of a skewed tree.

## Edge cases

- Both trees empty: the null pair returns true.
- One tree empty and the other not: false.
- Single nodes with equal values: true; different values: false.
- Trees of different shapes that still match after flips: handled by the crossed branch.
- Same node value appearing in different positions: unique-value constraint means the pairing is forced, and the recursion finds it.
- Duplicate values within one tree would break the uniqueness assumption, but the constraints exclude it.
