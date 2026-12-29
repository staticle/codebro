# Binary heap

A **binary heap** is a complete binary tree stored in an array that keeps the
**heap order**: every parent is no larger than its children (min-heap).
Because the tree is complete, node `i` has its children at `2i+1` and `2i+2`,
so no pointers are needed and the height is `floor(log2 n)`.

## Controls

- **Values** — `Insert values` sifts them up one at a time; `Build heap from
  values` lays them out and sifts down from the last internal node.

## Operations

- **insert** — append at the next free slot, then sift up while the parent is larger.
- **extract-min** — move the last element to the root, shrink, then sift the new root down.
- **peek** — read the root; heap order guarantees it is the minimum.
- **is-empty** — report whether the heap holds no keys; O(1), it reads the size.
- **size** — report how many keys the heap holds.
- **clear** — drop every element; the array is empty in O(1).
- **build** — heapify an arbitrary array in place: sift down from the last
  internal node toward the root. O(n), not O(n log n) — most nodes are near
  the bottom and have little to sift.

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
| is-empty | O(1) |
| size | O(1) |
| clear | O(1) |
| build | O(n) |

## Applications

Priority queues, heapsort and Dijkstra's algorithm all run on binary heaps.