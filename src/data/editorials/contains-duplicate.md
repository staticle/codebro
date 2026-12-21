Return `true` exactly when some value occurs at least twice. With `10^5` elements, comparing all pairs is `O(n^2)` and too slow. The reference takes the sorting route: after sorting, every group of equal values becomes contiguous, so a single adjacent scan decides the question. A hash set is the other standard answer and is `O(n)` expected, but sorting is simple, allocation-light and has no hashing caveat.

## Approach

Sort the array (the C++ reference sorts in place; the Python one sorts a copy and pairs neighbours). Then walk consecutive positions; if any two neighbours are equal, return `true`. If the scan finishes, all values are distinct and the answer is `false`.

```text
sort nums
for i in 0 .. n - 2:
    if nums[i] == nums[i + 1]:
        return true
return false
```

Why is this exact? If a value appears twice, all of its occurrences are contiguous in sorted order, so at least one adjacent pair inside that block is equal - the scan cannot miss it. Conversely, an adjacent equal pair is by definition a repeated value, so the scan never reports a duplicate that is not there. The two directions together make the result true if and only if the array has a duplicate.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the scan is linear.
- **Space:** `O(n)` for the sorted copy in Python (the C++ version sorts in place, so `O(1)` auxiliary beyond the sort's own stack).

## Edge cases

- A single element: the scan has no pairs, answer `false`.
- All elements equal: the first adjacent pair already matches.
- Negative values and values up to `10^9`: ordering handles them; no buckets or coordinate compression needed.
- Already distinct but unsorted: sorting reorders them, the scan finds nothing, answer `false`.
- An empty array (outside the constraints): no pairs, `false`.
