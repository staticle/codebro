# Heap sort

**Heap sort** builds a max-heap in place, then repeatedly swaps the root (the
maximum) with the last heap element and sifts the shrunken heap down. No
comparisons between sorted and unsorted regions are wasted.

## Controls

- **Values** — replaces the default bar set. The array is heapified as laid out,
  then drained by repeated extract-max.

## Operations

- **run heap sort** — build the heap, then extract-max once per position.

```text
build heap      [9, 7, 5, 2]
extract 9       swap root with last → sift down
```

## Complexity

| operation | cost |
| --- | --- |
| best | O(n log n) |
| average | O(n log n) |
| worst | O(n log n) |

## Applications

Sorting under a strict O(n log n) worst case with O(1) extra memory, and as the
source of priority-queue behaviour embedded in schedulers.