Given an array of citation counts, the h-index is the largest `h` for which at least `h` papers have at least `h` citations each. The number that matters is neither the average nor the maximum: one highly cited paper cannot lift `h` above the number of papers, and a long tail of low counts only matters through its length. The naive trap is testing each candidate `h` by recounting how many values reach it, which costs `O(n^2)`. A second trap is sorting ascending and then reasoning about the wrong index, because the h-th largest value sits at `citations[n - h]`, not `citations[h - 1]`.

## Approach

Sort the array in descending order. After that, the `h` largest citation counts are exactly `citations[0..h-1]`, and the smallest of them is `citations[h-1]`. A candidate `h` is achievable precisely when `citations[h-1] >= h`. Scan `h` from `n` down to 1 and return the first value that passes; if none does, return 0. Scanning downward matters: the first hit is the largest achievable `h`, so no separate maximum is needed. The scan stops early in practice, but its worst case is linear.

```text
citations.sort(reverse=True)
for h = n down to 1:
    if citations[h - 1] >= h:
        return h
return 0
```

When the scan tests `h`, the array is sorted, so at least `h` papers have citations at least `citations[h-1]`; the test `citations[h-1] >= h` therefore certifies `h` papers with at least `h` citations each. Conversely, if `citations[h-1] < h`, then only `h-1` papers can have `h` or more citations, so `h` is impossible. Every `h` above the returned one was tested and rejected, and the returned one is certified, so it is exactly the maximum. Returning 0 is correct when even `h = 1` fails, which happens only when every count is zero.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the scan is `O(n)`.
- **Space:** `O(1)` extra for the scan. The sort is in place, though Python's Timsort may allocate an auxiliary buffer up to `O(n)` in the worst case.

## Edge cases

- All citations zero: `h = 1` fails, returns 0.
- A single paper `[100]`: returns 1, since `h` cannot exceed the paper count.
- Many papers with one citation: returns 1, regardless of how many there are.
- Already sorted input: still correct; the code sorts unconditionally.
- Duplicate counts: harmless, since the test only compares one order statistic.
- `h` is capped at `n` by the loop's starting point.
