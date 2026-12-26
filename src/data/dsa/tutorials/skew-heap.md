# Skew heap

A **skew heap** is a mergeable heap with no node metadata at all: every merge
unconditionally swaps the two children of the winning root. That self-adjusting
swap is what bounds the amortised merge cost — no ranks to store or check.

## Controls

- **Values** — `Insert` merges each one in as a singleton heap.

## Operations

- **merge** — the larger root wins; recursively merge its right spine with the
  other heap, then swap left and right.
- **insert / remove** — merges with a singleton / with the rest of the heap
  (delete-min).
- **clear** — drop the root and every node below it; O(1).

```text
merge(9, 7)   → 7 root, 9 on the left (slots swapped)
merge(7(9), 5) → 5 root, spine 5 → 7 → 9, all left children
```

## Complexity

| operation | cost |
| --- | --- |
| merge | O(log n) amortised |
| insert | O(log n) amortised |
| delete-min | O(log n) amortised |
| clear | O(1) |

## Applications

Mergeable priority queues where simplicity beats worst-case guarantees; a
skew binomial queue is a classic variant.