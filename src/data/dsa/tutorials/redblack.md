# Red-black tree

A **red-black tree** is a binary search tree whose nodes carry a red or black
colour and obey five rules: the root is black, leaves (nulls) are black, no red
node has a red child, and every path from a node to its leaves carries the same
number of black nodes. Those rules cap the longest path at twice the shortest,
so the tree stays within a factor of two of optimal height.

## Controls

- **Values** — `Insert` reads them in order; `Search` and `Delete` read the first
  one against the tree built so far.
- **Null leaves** — draws the CLRS phantom ∅ leaves the black-height rule counts.

## Operations

- **insert** — insert the key as a red node (a red insert never breaks
  black-height), then fix violations: recolour when the uncle is red, rotate
  and recolour when the uncle is black or missing. The demo inserts 10, 20, 30
  and resolves the red-under-red with a left rotation at 10.
- **search** — a plain BST walk; colours are bookkeeping only.
- **print** — an in-order walk, which lists the keys in sorted order.
- **delete** — splice the node out (successor for two children). A red victim
  needs no repair and a black victim with one red child just turns it black, so
  the interesting case is a black leaf: plant a double-black marker in its
  place, then walk it up through the CLRS fix-up cases — red sibling: rotate
  and recolour; black sibling with black nephews: push the deficit up into the
  parent; red near nephew: rotate; red outer nephew: rotate plus recolour —
  until the deficit reaches the root, where it is simply recoloured black.

```text
insert 10      insert 20       insert 30         fix: rotate left at 10
   10(B)         10(B)           10(B)                  20(B)
                  \                \                   /    \
                  20(R)            20(R)              10(R)  30(R)
                                     \
                                     30(R)  ← red under red
```

## Show null leaves

The **Show null leaves** radio draws the phantom ∅ leaves. CLRS defines a
red-black tree over explicit null children and counts them as black, which is
what makes rule 4 checkable by eye: from the root, every path must cross the
same number of black nodes *and* end on a ∅. Turn it on while inserting 10, 20,
30 and the rotation at 10 is visible as a change in which ∅ each path reaches.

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