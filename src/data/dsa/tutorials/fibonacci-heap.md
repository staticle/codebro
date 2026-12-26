# Fibonacci heap

A **Fibonacci heap** is a lazy forest of min-heap-ordered trees. Inserts only
touch the root list, and all restructuring is deferred to extract-min, where
equal-degree roots are consolidated. The amortised analysis pays for the lazy
work in batches.

## Controls

- **Values** — `Insert` links each one to the root list as a singleton tree.

## Operations

- **insert** — link a singleton tree onto the root list; O(1), nothing percolates.
- **extract-min** — remove the minimum root, promote its children to the root
  list, then consolidate equal-degree roots.
- **merge** — splice two root lists; O(1).
- **clear** — drop the root list entirely; O(1). Unlike extract-min this
  never consolidates, because there is nothing left to consolidate.

```text
insert 42, 7, 19   roots: 42  7  19        (three singletons)
extract-min 7      promote 3, 9 → roots: 3  9  19  42
consolidate        3+9→B1, 19+42→B1, then B1+B1→B2 rooted at 3
new minimum: 3
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(1) |
| extract-min | O(log n) amortised |
| merge | O(1) |
| clear | O(1) |

## Applications

Dijkstra and Prim algorithms on dense graphs, where the cheap insert and merge
outweigh the larger constant factors.