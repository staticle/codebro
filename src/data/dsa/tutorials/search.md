# Linear vs binary search

**Linear search** reads cells left to right until one reaches the target — it
works on any array. **Binary search** needs a *sorted* array: compare with the
middle of the live range and discard half of it every step, so the number of
comparisons grows with `log n`, not `n`.

## Controls

- **Search for** — the target. Blank means `24`. Both operations read it.
- **List size** — `Small (7)` uses the worked example below; `Large (18)` draws
  a wider sorted list, which is where the `log n` against `n` gap shows.

UBC's page also offers these two controls; the not-found branch is live in both
algorithms here, and binary search labels its `low` / `mid` / `high` pointers
under the array the way UBC's coloured boxes do.

## Operations

- **Linear** — probe cells `0, 1, 2, …`; stop at the first cell that is not
  below the target. Worst case reads all `n`.
- **Binary** — keep `lo`/`hi`; probe `mid`, move one bound past the middle,
  repeat until the range empties.

```text
array   3  7  12  18  24  31  42     target 24
linear: 3, 7, 12, 18, 24            → 5 comparisons
binary: mid 18 → mid 31 → mid 24    → 3 comparisons

target 50 (absent)
linear: runs off the end            → 7 comparisons
binary: low 7 > high 6              → 3 comparisons, range empty
```

## Complexity

| operation | cost |
| --- | --- |
| linear | O(n) |
| binary | O(log n) |

## Applications

Sorted-table lookup, range queries and any search where the data is ordered —
binary search is the reason `sort` + `bsearch` beats `scan` at scale.