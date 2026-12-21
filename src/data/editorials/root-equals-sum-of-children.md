You are given the root of a binary tree with exactly three nodes: the root and its two children. Return `true` if the root's value equals the sum of the children's values, and `false` otherwise. Values lie in `[-100, 100]`. The naive trap is to reach for a general tree traversal or to guard against missing children - the constraints guarantee exactly three nodes, so both children always exist, and the whole question is a single comparison. A second trap is sloppiness with negatives: `5` against `3 + 1` is false, but `-5` against `-2 + -3` is true, and an inequality test or an absolute value would get these wrong.

## Approach

Read the three values and compare the root with the sum of the children.

```text
return root.val == root.left.val + root.right.val
```

The tree's node set is exactly `{root, left, right}`, so "the root equals the sum of its children" is precisely the equality in the expression - there is nothing else in the tree that could contribute. The sum of two values in `[-100, 100]` lies in `[-200, 200]`, and the root too is in `[-100, 100]`, so the arithmetic cannot overflow in any supported integer type. No recursion is needed: a traversal would visit the same three nodes and then have to special-case the depth, which is strictly more code for the same answer.

## Complexity

- **Time:** `O(1)` - two reads and one addition.
- **Space:** `O(1)` - no stack, no queue.

## Edge cases

- Negative values: `root = -5` with children `-2` and `-3` returns `true`.
- All zeros: `0 == 0 + 0`, `true`.
- Mixed signs: `root = 0` with children `1` and `-1` returns `true`.
- A child equal to the root: `root = 4` with children `4` and `0` returns `true`.
- Values at the extremes still fit comfortably; no overflow handling is needed.
