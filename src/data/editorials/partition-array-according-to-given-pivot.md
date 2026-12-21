Rearrange `nums` so that every element smaller than `pivot` comes first, all copies of `pivot` sit in the middle, and every larger element comes last - while preserving the relative order within the smaller group and within the larger group. `pivot` is guaranteed to appear in `nums`. The naive traps are sorting (wrong, since it destroys the required relative order and costs `O(n log n)`) and an in-place quicksort-style partition (also wrong, because swapping is not stable). Stability is the real requirement, so elements must be collected in input order.

## Approach

Make one pass over `nums` and append each element to one of three buckets: `a` if it is less than `pivot`, `b` if it equals it, `c` if it is greater. Return `a + b + c`. The Python reference builds exactly these three lists; the Java reference writes the same partition into one output array with three scans, one bucket per pass, which avoids the intermediate lists but keeps the identical ordering.

```text
a = []; b = []; c = []
for x in nums:
    if x < pivot: a.append(x)
    elif x == pivot: b.append(x)
    else: c.append(x)
return a + b + c
```

The invariant is that at any point during the pass, each bucket holds the elements of its category encountered so far, in their original relative order. Appending preserves that order, so after the pass `a` and `c` are stable subsequences of the input. Concatenating `a`, `b`, `c` satisfies all three requirements at once: every element less than `pivot` precedes every element greater than it (all of `a` before all of `c`), every copy of `pivot` lies between them, and within the less and greater groups the original order is intact. Elements equal to `pivot` are indistinguishable for the ordering requirement, so their internal order does not matter.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` work per element, plus a linear concatenation.
- **Space:** `O(n)` for the buckets (the Java variant uses `O(1)` auxiliary beyond the required output array).

## Edge cases

- Pivot is the minimum: bucket `a` is empty and the result is all copies of `pivot` followed by the larger elements in order.
- Pivot is the maximum: bucket `c` is empty and the result is the smaller elements in order followed by the pivot copies.
- All elements equal to `pivot`: `a` and `c` are empty, and the array is unchanged.
- Duplicates of `pivot`: all land in `b` together, preserving their order.
- Negative values and a negative pivot: only the comparisons matter, and they are unchanged.
- A single element: returns the same array.
