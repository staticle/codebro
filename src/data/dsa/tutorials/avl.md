# AVL tree

An **AVL tree** is a binary search tree that stores a balance factor at every
node — the height difference between its left and right subtrees. When a
balance factor reaches ±2, a rotation re-balances the subtree in constant time,
guaranteeing height O(log n).

## Controls

- **Values** — `Insert values → rotate` reads them in order and stops at the
  first rotation the tree needs; `Search` and `Delete` read the first one.

## Operations

- **rotate** — after an insert that tips a node to balance factor ±2, pick the
  case (left-left, left-right, right-left, right-right) and apply one or two
  rotations. The left-left demo rotates right at 30 after inserting 10.
- **search** — an ordinary BST walk; the rotations only change the shape.
- **delete** — splice the key out (successor for two children), then rotate on
  the way up while |balance| > 1. Delete-time rebalancing is a distinct
  algorithm from insert's: with the removed key gone, the rotation direction is
  chosen from the taller child's own balance factor rather than which side the
  inserted key fell on. The demo deletes 10 from a balanced tree and reports
  whether a rotation was needed.
- **print** — an in-order walk; the rotations preserve it, so the dump is sorted
  no matter what shape the tree took.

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
| delete | O(log n) |
| rotate | O(1) |

A rotation re-links at most three nodes, so the fix-up after an insert is
constant; at most one rotation is needed per insert (two for the mixed cases).

## Applications

Read-heavy ordered maps where strict height guarantees matter more than raw
insert speed; the basis for many balanced-container implementations.