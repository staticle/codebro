# B+ tree

A **B+ tree** is a B-tree variant where internal nodes hold separator keys
only and every value lives in the leaves. The leaves are linked into a chain,
so every search walks the same depth and range scans become a pointer walk
instead of repeated tree descents.

## Controls

- **Values** — `Insert` reads them in order; `Search` and `Delete` read the first
  one against the tree built so far.
- **Max degree** — the leaf capacity, 3–7.

## Operations

- **insert** — descend to the target leaf and insert there; on overflow the
  leaf splits and its middle key is *copied up* (not moved) as a separator in
  the parent.
- **search** — compare against separators to pick a child, then read the
  answer from the leaf; the leaf chain serves range queries.
- **delete** — splice the key from the leaf that owns it and merge the
  underfull leaves: empty leaves are dropped and their parents drained upward.
  The separators are then rebuilt from the leaves' subtree minima, so no key
  moves between nodes — only the deleted key leaves the tree.
- **print** — walk the chained leaves left to right; that is the key order, and
  the chain is what makes it a single sequential pass.
- **clear** — drop every node and the leaf chain, leaving an empty scene.

```text
insert 10, 20         insert 30 → split         insert 50 → split
   [10 20] leaf          [20] separator          [20 40] separator
                        /    \                   /     |     \
                     [10]──>[30]              [10]──>[30]──>[50]
```

## Max degree

The **Max degree** radio sets the order m, capping a node at m − 1 keys. Unlike
the B-tree, a split here *copies* the middle key up as a separator, so the
separator is a duplicate of a leaf key and the leaf keeps it. Higher degrees
mean fewer levels and longer leaves — the trade a storage index makes for
cheaper range scans.

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) |
| search | O(log n) |
| range scan | O(log n + k) |

A range scan costs one descent plus k sequential leaf hops, versus k separate
descents in a plain B-tree.

## Applications

Database and key-value store indexes that serve range queries (InnoDB
secondary indexes, RocksDB, many file systems) — the chained leaves are the
point.