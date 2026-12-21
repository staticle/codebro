Simulate `k` operations: each time find the minimum value (first occurrence on ties) and multiply it by `multiplier`. With `n <= 100` and `k <= 10` this is tiny, so the real question is doing it cleanly. After multiplying, the element moves somewhere else in the order, so the next minimum must be recomputed. The naive trap is repeatedly sorting, or remembering only the index of the last minimum and multiplying it again when it is no longer the minimum.

## Approach

Put all indices in a min-heap keyed by `(nums[i], i)` - value first, index as the tie-break, which encodes "first occurrence". Each operation pops the smallest entry, multiplies the value in `nums`, and pushes the index back with its new value. The heap always mirrors the array, so the next pop is exactly the element the statement asks for.

Since `k <= 10` and `n <= 100`, a linear scan for the minimum per operation (`O(nk)`) is equally fine - the C, Kotlin and Swift references do exactly that - but the heap version is the one that generalizes to the hard version of this problem.

```text
pq = min-heap of (nums[i], i) for i in 0..n-1
repeat k times:
    (x, i) = pq.pop()
    nums[i] = x * multiplier
    pq.push((nums[i], i))
return nums
```

Invariant: before each operation the heap contains exactly one entry per index, holding that index's current value, ordered by `(value, index)`. Therefore pop returns the index of the minimum value and, among equal minima, the smallest index - precisely the selection rule. Updating `nums[i]` and reinserting restores the invariant. After `k` operations the array is the result of `k` correct steps, which is the required final state.

## Complexity

- **Time:** `O((n + k) log n)` with the heap; `O(nk)` for the scan version.
- **Space:** `O(n)` for the heap (the scan version is `O(1)` extra).

## Edge cases

- `multiplier = 1`: nothing changes.
- Ties: `[1,1]`, `k = 1`, `multiplier = 5` must produce `[5,1]`; the index tie-break guarantees it.
- One element: it is multiplied `k` times.
- The same index can be chosen several times in a row: `[1,2]`, `k = 3`, `multiplier = 4` gives `[16,8]`.
- Values stay small - at most `100 * 5^10 < 2^31` - though the C reference computes in `long long` anyway.
