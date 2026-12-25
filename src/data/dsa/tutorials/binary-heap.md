# Binary heap

A **binary heap** is a complete binary tree stored in an array that keeps the
**heap order**: every parent is no larger than its children (min-heap).
Because the tree is complete, node `i` has its children at `2i+1` and `2i+2`,
so no pointers are needed and the height is `floor(log2 n)`.

## Operations

- **insert** — append at the next free slot, then sift up while the parent is larger.
- **extract-min** — move the last element to the root, shrink, then sift the new root down.
- **peek** — read the root; heap order guarantees it is the minimum.

```text
insert 2   [2]
insert 9   [2 9]             (parent 2 is smaller, stays)
insert 7   [2 9 7]
insert 5   [2 9 7 5] → sift up → [2 5 7 9]
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) |
| extract-min | O(log n) |
| peek | O(1) |

## Applications

Priority queues, heapsort and Dijkstra's algorithm all run on binary heaps.