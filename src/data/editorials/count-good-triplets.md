Count index triples `i < j < k` such that `|arr[i] - arr[j]| <= a`, `|arr[j] - arr[k]| <= b`, and `|arr[i] - arr[k]| <= c`. The array has at most 100 elements, so exhaustive enumeration is not just acceptable - it is the intended solution, about 161700 triples in the worst case. The naive trap here is over-engineering: sorting the array (which destroys the index-order requirement) or building range structures for a problem whose constraints make the cubic loop instant.

## Approach

1. Initialize `ans = 0`.
2. Loop `i` from `0` to `n - 1`, `j` from `i + 1` to `n - 1`, `k` from `j + 1` to `n - 1`.
3. If all three absolute differences are within `a`, `b`, `c`, increment `ans`.
4. Return `ans`.

```text
ans = 0
for i in 0..n-1:
    for j in i+1..n-1:
        for k in j+1..n-1:
            if |arr[i]-arr[j]| <= a and |arr[j]-arr[k]| <= b and |arr[i]-arr[k]| <= c:
                ans += 1
return ans
```

The loops enumerate each index triple with `i < j < k` exactly once - they are three nested choices from the ordered index set - and the condition tested is the definition verbatim. So `ans` counts exactly the good triplets: no triple can be skipped, since all are generated, and no triple is counted twice, since each has a single ordered representation. Note that equal values at different indices are distinct triples; the examples count each index combination separately, which is what the index loops naturally do.

## Complexity

- **Time:** `O(n^3)` - three nested loops; at most `C(100, 3) = 161700` iterations, each constant work.
- **Space:** `O(1)` - only the counter.

## Edge cases

- `a = b = c = 0`: only triples of equal values count.
- Huge thresholds (the maximum value range): every triple counts, `C(n, 3)`.
- `n = 3`: returns `0` or `1`.
- Duplicates in `arr`: still counted per index triple, as required.
- Sorting would change the meaning: the conditions are on the original index order, not on values in sorted order.
