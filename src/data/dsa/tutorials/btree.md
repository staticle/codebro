# B-tree

A **B-tree** is a balanced multiway tree: each node holds up to m − 1 keys and
up to m children (order m). Nodes split when they overflow, promoting the middle
key, which keeps every leaf at the same depth and the fan-out wide enough that
one disk page holds a whole node.

## Controls

- **Values** — `Insert` reads them in order; `Search` and `Delete` read the first
  one against the tree built so far.
- **Max degree** — the node capacity, 3–7.
- **Preemptive split** — split a full node before descending rather than after.

## Operations

- **insert** — descend to the leaf where the key belongs; if the leaf is full,
  split it and promote the middle key into the parent, possibly cascading a
  root split that grows the tree by one level.
- **search** — at each node compare against its keys in order and descend to
  the matching child; a miss is a key comparison against a full node.
- **print** — read the leaves left to right. Every key lives in a leaf, so the
  leaf order is the tree's key order.
- **delete** — splice the key from the leaf that owns it (separators are copies
  of data keys), then drain the empty nodes: an empty leaf is dropped and an
  empty internal node lifts its children onto the grandparent. Finally the
  separators are rebuilt from the leaves' subtree minima, so no key ever moves
  between nodes — the data only shrinks by the one deleted key.
- **clear** — drop every node, leaving an empty scene.

```text
insert 10, 20        insert 30 → split        insert 50 → split
    [10 20]             [20]                     [20 40]
                       /    \                   /   |   \
                    [10]   [30]              [10] [30] [50]
```

## Max degree

The **Max degree** radio picks the order m; a node holds at most m − 1 keys, so
the radio is really the overflow threshold. Order 3 splits as soon as a third
key arrives, order 7 absorbs six. Raising the degree makes the tree shallower —
height ≈ log_m n — which is the whole point for a disk-backed index, where each
level is one page read.

## Preemptive split

The **Preemptive split** checkbox splits a full node *before* descending into
it, instead of splitting an overfull node after the key lands. Every key still
ends up in a leaf at the same depth, but the tree comes out **taller**: splitting
early means each level absorbs fewer keys on the way down. Watch the slot count
change between the two settings at the same degree — that difference is the
whole effect. UBC only offers it at even degrees, because a promotion can refill
the parent the descent has already passed.

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) |
| search | O(log n) |
| split | O(1) per node |

With order m the height is about log_m n — huge branching factors make real
B-trees only three or four levels deep for millions of keys.

## Applications

The default index structure of relational databases and file systems (NTFS,
HFS+, ext4 extents): wide nodes match disk pages, and splits keep the tree
balanced without rotations.