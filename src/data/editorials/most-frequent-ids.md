IDs are added and removed over `n` steps: step `i` changes the count of ID `nums[i]` by `freq[i]` (positive adds, negative removes), and after every step you report the count of the most frequent ID, or `0` when the collection is empty. With `n` up to `10^5` and every count able to shift on every step, recomputing the maximum from scratch is `O(n^2)`. The maximum only changes around the ID being updated, so the right structure is a max-heap with lazy deletion.

## The key observation

When an ID's count goes from `old` to `new`, the heap entry holding `old` becomes obsolete, and the new count must be inserted. Entries are compared by value only - two IDs at count `5` are interchangeable for the maximum - so a single stale marker per abandoned count is enough, even if the same ID later returns to `5`.

## Approach

`cnt[id]` holds the current count. Before an update the old count's heap entry is marked stale with `lazy[old] += 1`; then `cnt[x] += f` and the new count is pushed. The top of the heap is trustworthy only when no stale marker is left for its value, so the cleanup loop consumes one marker and pops while `lazy[top] > 0`. Whatever remains at the top is the true maximum, and an empty heap reports `0`.

```text
cnt = {}, lazy = {}, heap = max-heap
ans = []
for i = 0 to n-1:
    x = nums[i]
    lazy[cnt[x]] += 1          # the old count entry is now stale
    cnt[x] += freq[i]
    heap.push(cnt[x])
    while heap is not empty and lazy[heap.top] > 0:
        lazy[heap.top] -= 1
        heap.pop()
    ans.append(heap is empty ? 0 : heap.top)
return ans
```

For every positive value `v`, the invariant is `heap entries equal to v` minus `remaining markers for v` equals the number of IDs currently at `v`. An update moves one ID from `old` to `new`: it adds one marker for `old` and one entry for `new`, preserving the difference, and cleanup pops one entry per marker, restoring equality. So after cleanup, if the top is `v > 0` then some ID really has count `v`, and no larger count is attained, because every live count still has an entry in the heap. If the heap is empty or its top is `0`, every count is `0` and the reported answer `0` is correct.

## Complexity

- **Time:** `O(n log n)` - each step does one push and amortized at most one pop per pushed entry.
- **Space:** `O(n)` for the count map, the marker map and the heap.

## Edge cases

- Empty collection: the heap is empty and the step reports `0`.
- Negative `freq`: removals work exactly like additions, and counts never go below zero by the input guarantee.
- The same ID updated many times: each update leaves one marker behind, so old entries drain as the heap is cleaned.
- Counts can reach `n * max|freq|`, about `10^10`: C++ must use `long long`; Python and JavaScript numbers handle it.
- Ties: only the count is reported, so any ID attaining the maximum is fine.
- The first update of an ID marks count `0` although no `0` entry was ever pushed; those extra markers can only retire attained `0` entries, and a top of `0` already reports the correct answer.
