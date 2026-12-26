# Comparison sorts

**Comparison sorts** order elements only by comparing pairs. Six classics run over
the same bars: bubble, insertion, selection, quick, merge and shell.

## Controls

- **Values** — replaces the default bar set for all six sorts. UBC's "Change
  Size" button is superseded: typing values is the same control, and wider.

## Operations

- **run bubble sort** — one pass per position; adjacent pairs are compared and
  swapped when out of order, so the largest unsorted value sinks to the end and is
  marked in final place.
- **insertion** — take each key in turn and shift the greater keys right until its
  slot opens.
- **selection** — scan the unsorted tail for the smallest value and swap it into
  place.
- **quick** — partition around the last element: smaller values move into the left
  run, the pivot lands between them, and both halves recurse.
- **merge** — split, sort the halves, then merge two sorted runs by repeatedly
  taking the smaller head.
- **shell** — insertion sort with a stride: the gap halves from n/2 down to 1, each
  pass pre-sorting elements that are far apart.

```text
[42, 7]   42 > 7 → swap
[7, 42]   pass ends, 42 in place
```

## Complexity

| algorithm | best | average | worst |
| --- | --- | --- | --- |
| bubble | O(n) | O(n²) | O(n²) |
| insertion | O(n) | O(n²) | O(n²) |
| selection | O(n²) | O(n²) | O(n²) |
| quick | O(n log n) | O(n log n) | O(n²) |
| merge | O(n log n) | O(n log n) | O(n log n) |
| shell | — | O(n log n) | gap-dependent |

## Applications

Teaching baseline and small arrays where implementation simplicity beats
throughput; the same compare-and-swap idea powers insertion, selection, quick
and merge sorts.