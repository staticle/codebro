The process is deterministic: repeatedly take the smallest unmarked value (leftmost on ties), add it to the score, and mark it plus its two neighbors. With `n` up to $10^5$, rescanning for the minimum each round is $O(n^2)$ - too slow - and the traps are to sort the values and lose the indices, or to forget that an element can be marked as a neighbor long before it is ever considered.

## Approach

- Push every `(value, index)` pair into a min-heap; tuple order gives the index tie-break for free.
- Keep a boolean `marked` array.
- Repeat: discard heap tops that are marked, pop the smallest, add its value, and mark it and its existing neighbors.

```text
heap = min-heap of (nums[i], i) for all i
marked[0..n-1] = false
ans = 0
while heap is not empty:
    while heap top is marked: pop it
    (x, i) = pop heap
    ans = ans + x
    marked[i] = true
    if i > 0: marked[i-1] = true
    if i < n-1: marked[i+1] = true
return ans
```

The invariant at the start of each round is that every unmarked element is still in the heap. After discarding marked tops, the heap top is the smallest unmarked element, with ties broken by the smallest index - exactly the choice the algorithm specifies. Marking neighbors does not remove them from the heap; they are lazily discarded when they surface, so each element is popped exactly once, either as a real choice or as a discard. The accumulated score is therefore precisely the sum the specified algorithm would produce. Termination holds because every round marks at least the popped index.

## Complexity

- **Time:** `O(n log n)` - heapify is `O(n)`, and each element is pushed once and popped once.
- **Space:** `O(n)` for the heap and the marked array.

## Edge cases

- `n = 1`: the single element is chosen, its neighbors do not exist, and the score is `nums[0]`.
- All values equal: ties pick index 0 first, marking 0 and 1; then index 2, and so on - about `ceil(n/2)` picks.
- Boundary indices: only existing neighbors are marked.
- Duplicate values: the index tie-break decides, so the heap must order by `(value, index)`, not value alone.
- Values up to $10^6$ with `n = 10^5`: the score can reach $10^{11}$ - use 64-bit in C++ or Java.
- An element marked earlier as a neighbor is simply skipped later by the lazy discard.
