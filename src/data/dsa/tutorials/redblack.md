# Red-black tree

A **red-black tree** is a binary search tree whose nodes carry a red or black
colour and obey five rules: the root is black, leaves (nulls) are black, no red
node has a red child, and every path from a node to its leaves carries the same
number of black nodes. Those rules cap the longest path at twice the shortest,
so the tree stays within a factor of two of optimal height.

## Operations

- **insert** — insert the key as a red node (a red insert never breaks
  black-height), then fix violations: recolour when the uncle is red, rotate
  and recolour when the uncle is black or missing. The demo inserts 10, 20, 30
  and resolves the red-under-red with a left rotation at 10.
- **search** — a plain BST walk; colours are bookkeeping only.

```text
insert 10      insert 20       insert 30         fix: rotate left at 10
   10(B)         10(B)           10(B)                  20(B)
                  \                \                   /    \
                  20(R)            20(R)              10(R)  30(R)
                                     \
                                     30(R)  ← red under red
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) |
| search | O(log n) |
| delete | O(log n) |

## Applications

The ordered-map backend of `std::map` (C++), `TreeMap` (Java) and the Linux
kernel's task scheduler — anywhere a guaranteed O(log n) bound beats AVL's
stricter balancing.