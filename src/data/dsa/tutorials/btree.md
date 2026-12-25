# B-tree

A **B-tree** is a balanced multiway tree: each node holds up to m − 1 keys and
up to m children (order m). Nodes split when they overflow, promoting the middle
key, which keeps every leaf at the same depth and the fan-out wide enough that
one disk page holds a whole node.

## Operations

- **insert** — descend to the leaf where the key belongs; if the leaf is full,
  split it and promote the middle key into the parent, possibly cascading a
  root split that grows the tree by one level.
- **search** — at each node compare against its keys in order and descend to
  the matching child; a miss is a key comparison against a full node.

```text
insert 10, 20        insert 30 → split        insert 50 → split
    [10 20]             [20]                     [20 40]
                       /    \                   /   |   \
                    [10]   [30]              [10] [30] [50]
```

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