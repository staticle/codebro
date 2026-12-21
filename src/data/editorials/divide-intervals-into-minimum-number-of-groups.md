Given inclusive intervals `[left, right]`, split them into the minimum number of groups where no two intervals in a group intersect. Note that `[1, 5]` and `[5, 8]` do intersect at 5. This is the interval-graph coloring problem: the minimum number of groups equals the maximum number of intervals overlapping at any single point. The naive trap is trying to assign groups greedily without sorting or to enumerate partitions; a sweep with a heap gets the answer in `O(n log n)`.

## The key observation

A point covered by `k` intervals forces those `k` intervals into `k` distinct groups, since every pair among them intersects - so the answer is at least the maximum overlap. Conversely, processing intervals by left endpoint and putting each one in any group whose last interval already ended gives exactly the maximum-overlap number of groups, so the bound is tight.

## Approach

Sort intervals by left endpoint. Keep a min-heap of the right endpoints of the intervals currently ending each group. For each `[l, r]`:

- If the heap is non-empty and its minimum is `< l`, that group's last interval ends strictly before `l`, so the group is free - pop it.
- Push `r`.

The heap size at the end is the number of groups.

```text
heap = min-heap
for (l, r) in sorted(intervals):
    if heap not empty and heap.top < l:
        pop(heap)
    push(heap, r)
return heap.size
```

After each iteration the heap contains one right endpoint per group in use: the end of that group's most recent interval. Sorting by left endpoint means every interval seen so far starts at or before `l`, so a group can accept `[l, r]` exactly when its last end is `< l` - the strict comparison encodes the inclusive intervals. Reusing the group with the smallest end is the classic earliest-finish choice: if any group can take the interval, that one can, and leaving later-ending groups untouched can only help future intervals. The heap size after pushing equals the number of intervals covering `l`, so its maximum over the run is the maximum overlap, and the heap's final size is that maximum because it never drops below the peak reached earlier.

## Complexity

- **Time:** `O(n log n)` - sorting plus one heap operation per interval.
- **Space:** `O(n)` for the heap.

## Edge cases

- Touching intervals `[1, 5]`, `[5, 8]`: `5 < 5` is false, so they get different groups - correct for inclusive intervals.
- Fully disjoint intervals: the heap stays at size 1.
- All intervals identical or nested: every interval overlaps every other, so the answer is `n`.
- Many intervals starting at the same point: they all overlap there; the sorted order among them does not matter.
- A group freed by an interval ending exactly at `l - 1` is reused, since `l - 1 < l`.
