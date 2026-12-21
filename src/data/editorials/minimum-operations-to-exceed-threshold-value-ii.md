An operation takes the two smallest values `x` and `y`, removes them, and inserts `min(x, y) * 2 + max(x, y)`; return the minimum number of operations needed so that every element is at least `k`. With up to `2 * 10^5` elements, an `O(n^2)` sorted-array simulation is the trap, and so is assuming the replacement fits in 32 bits. The operation only ever increases values, so the work is decided by the smallest elements.

## The key observation

The replacement `2x + y` is strictly larger than both `x` and `y`, so a value already at least `k` never has to be touched while something smaller exists - merging it can only be a last resort when a single small element remains. The smallest element below `k` must be merged at least once, and the cheapest partner that raises it is the second smallest. The sum of the array grows by exactly `x` per operation regardless of the partner, but pairing with the second smallest produces the largest possible minimum afterwards, which is what the threshold condition depends on. An exchange argument formalizes this: swapping a larger partner for the second smallest leaves the sum unchanged and increases the minimum, and the operation is monotone, so no strategy with that first move needs fewer operations.

## Approach

- Put every element in a min-heap.
- While the heap has at least two elements and its minimum is below `k`, pop the two smallest `x <= y`, push `2 * x + y`, and count the operation.
- Return the count.

```text
heap = min-heap(nums)
ans = 0
while heap.size > 1 and heap.top < k:
    x = heap.pop()
    y = heap.pop()
    heap.push(2*x + y)
    ans += 1
return ans
```

The heap invariant is that it holds exactly the current multiset, so `heap.top` is the only element that can still violate the threshold: if it is at least `k`, everything is. Each iteration strictly raises the minimum (the new value exceeds both popped ones and all remaining elements were no smaller than `y`), so the loop makes progress and ends in at most `n - 1` operations; the input guarantee ensures it ends with `heap.top >= k`, never on a single leftover below `k`.

## Complexity

- **Time:** `O(n log n)` - each operation does two pops and one push on a heap of size at most `n`, and there are at most `n - 1` operations.
- **Space:** `O(n)` for the heap.

## Edge cases

- Already all elements at least `k`: zero operations.
- Two elements: the loop performs at most one operation.
- Duplicates: they are handled like any other equal values.
- Values exceed 32 bits as operations accumulate (roughly `4 * 10^14` in the worst case): use 64-bit integers.
- One element below `k` with the rest above: the loop still merges it with the smallest remaining element.
- `k` larger than every original value: every element eventually takes part in a merge.
