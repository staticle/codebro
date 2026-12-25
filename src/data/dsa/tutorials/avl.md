# AVL tree

An **AVL tree** is a binary search tree that stores a balance factor at every
node — the height difference between its left and right subtrees. When a
balance factor reaches ±2, a rotation re-balances the subtree in constant time,
guaranteeing height O(log n).

## Operations

- **rotate** — after an insert that tips a node to balance factor ±2, pick the
  case (left-left, left-right, right-left, right-right) and apply one or two
  rotations. The left-left demo rotates right at 30 after inserting 10.
- **search** — an ordinary BST walk; the rotations only change the shape.

```text
insert 30, 20, 10          insert 10          rotate right at 30
   30 (+2)                   30                   20
  /                          /                   /  \
 20 (+1)                   20                   10   30
/                          /
10                        10
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) |
| search | O(log n) |
| rotate | O(1) |

A rotation re-links at most three nodes, so the fix-up after an insert is
constant; at most one rotation is needed per insert (two for the mixed cases).

## Applications

Read-heavy ordered maps where strict height guarantees matter more than raw
insert speed; the basis for many balanced-container implementations.