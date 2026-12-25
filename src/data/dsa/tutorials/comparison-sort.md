# Comparison sorts

**Comparison sorts** order elements only by comparing pairs. Bubble sort is the
canonical example: it repeatedly swaps adjacent out-of-order pairs, so the
largest remaining value sinks to the end on each pass.

## Operations

- **run bubble sort** — one pass per position; each pass bubbles the largest unsorted value to the end.

```text
[42, 7]   42 > 7 → swap
[7, 42]   pass ends, 42 in place
```

## Complexity

| operation | cost |
| --- | --- |
| best | O(n) |
| average | O(n²) |
| worst | O(n²) |

## Applications

Teaching baseline and small arrays where implementation simplicity beats
throughput; the same compare-and-swap idea powers insertion, selection, quick
and merge sorts.