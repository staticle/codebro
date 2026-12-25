# Linear vs binary search

**Linear search** reads cells left to right until the target appears — it works
on any array. **Binary search** needs a *sorted* array: compare with the middle
of the live range and discard half of it every step, so the number of
comparisons grows with `log n`, not `n`.

## Operations

- **Linear** — probe cells `0, 1, 2, …` until a match; worst case reads all `n`.
- **Binary** — keep `lo`/`hi`; probe `mid`, move one bound past the middle,
  repeat until the range empties.

```text
array   3  7  12  18  24  31  42     target 24
linear: 3, 7, 12, 18, 24            → 5 comparisons
binary: mid 18 → mid 31 → mid 24    → 3 comparisons
```

## Complexity

| operation | cost |
| --- | --- |
| linear | O(n) |
| binary | O(log n) |

## Applications

Sorted-table lookup, range queries and any search where the data is ordered —
binary search is the reason `sort` + `bsearch` beats `scan` at scale.