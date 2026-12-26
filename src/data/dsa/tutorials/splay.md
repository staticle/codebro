# Splay tree

A **splay tree** is a binary search tree that restructures itself on every
access: after a search, insert or delete, rotations lift the touched node to
the root. Recently used keys therefore sit near the top, giving excellent
cache-local behaviour without any balancing factors.

## Controls

- **Values** — every operation reads the first one: insert splices it in, search
  and splay lift it to the root, delete splays it and splices the root out.

## Operations

- **insert** — an ordinary BST insert; the splay happens on the following
  access.
- **splay** — rotate the accessed node up in two phases: first at its parent
  (zig-zig/zig-zag), then at the root (zig), preserving in-order order. The
  demo splays 10 to the root of 30(20(10), 40).
- **delete** — splay the target to the root first, so the splice only touches
  the root: with no right subtree the left subtree takes over, and with both
  subtrees present the right subtree hangs off the rightmost node of the left
  subtree.
- **search** — descend like a BST, then splay the hit to the root so the next
  access to it is free; a miss splays the deepest visited node.
- **print** — an in-order walk; splaying reorders by recency, never by key, so
  the dump stays sorted.

```text
insert 30, 20, 40, 10      splay(10): rotate at 20     splay: zig at 30
        30                        30                        10
       /  \                      / \                      /  \
      20    40                 10   40                   30    —
     /                            \                     /  \
    10                            20                   20    40
```

## Complexity

| operation | cost |
| --- | --- |
| search | O(log n) amortised |
| insert | O(log n) amortised |
| delete | O(log n) amortised |
| splay | O(log n) amortised |

A single splay can touch O(n) nodes, but the amortised cost over any sequence
of operations is O(log n) — accesses to the same key keep paying less.

## Applications

Caches and self-adjusting data structures (the self-organizing move-to-front
idea generalised to trees), and schemes that exploit locality of reference.