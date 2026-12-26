# Binomial queue

A **binomial queue** is a forest of binomial trees `B0, B1, B2, …`, where `Bk`
has `2^k` keys and its root has children that are the roots of `B(k-1)` down
to `B0`. At most one tree per order exists, so the queue is the binary
representation of its size — merging is binary addition with carries.

## Operations

- **merge** — combine two trees of equal order: the larger root becomes a child
  of the smaller, producing one tree of the next order.
- **insert** — add a `B0` singleton and cascade carries while two trees share
  an order.
- **find-min** — scan the roots; only `O(log n)` of them exist.
- **remove-min** — find the smallest root, then merge its children back into
  the root list and consolidate the equal-order pairs.
- **clear** — drop every tree; O(1).

```text
B1(4→9), B0(7)  + insert 2
  B0 carry: 2 beats 7   → B1(2→7)
  B1 carry: 2 beats 4   → B2: root 2, children 7 and 4(→9)
```

## Controls

- **Insert** reads the values box (comma-separated keys): each key joins as a
  `B0` singleton and the carry cascade runs on the live forest, so successive
  inserts compose. With an empty box it replays the classic `4, 9, 7 → 2` carry.
- **Remove smallest** and **Clear** act on the forest the earlier operations
  left behind; **Merge** replays the fixed equal-order pair.

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) amortised |
| merge | O(log n) |
| find-min | O(log n) |
| remove-min | O(log n) |
| clear | O(1) |

## Applications

Mergeable priority queues with predictable worst-case merges — the structure
behind skew binomial queues and some schedulers.