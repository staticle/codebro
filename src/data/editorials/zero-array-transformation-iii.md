Each query `[l, r]` can decrement any subset of `[l, r]` by one, and we want the maximum number of queries we can throw away while still being able to zero `nums` - or -1 if that is impossible. Trying subsets is exponential; the interval structure is what makes a sweep work.

## The key observation

Process indices left to right. At position `i`, the useful queries are those with `l <= i <= r`. If the coverage so far is short of `nums[i]`, we must start using an available query covering `i`; among those, the one with the largest `r` is the safest, because it covers everything any other candidate covers from `i` onward and stays useful longer. That is the classic exchange argument: replacing a chosen query by a farther-reaching one never reduces coverage at any future position.

## Approach

Sort queries by `l`, sweep `i`, push every query with `l <= i` into a max-heap keyed by `r`, and keep `cur`, the number of used queries covering `i`, via a difference array `d` (`d[r + 1] -= 1` when a query is used). While `cur < nums[i]`, pop the largest `r`; if it is below `i`, nothing can cover `i` and we return -1. Otherwise use it. At the end, all remaining heap entries are unused queries, so the answer is the heap size.

```text
sort queries by l
heap = max-heap of r
d = [0] * (n + 1)
cur = 0, j = 0
for i in 0..n-1:
    cur += d[i]
    while j < m and queries[j].l <= i:
        push heap(queries[j].r)
        j += 1
    while cur < nums[i] and heap is not empty and heap.max >= i:
        cur += 1
        r = pop heap.max
        d[r + 1] -= 1
    if cur < nums[i]:
        return -1
return heap.size
```

After each position `i`, every index `<= i` has received at least `nums` units, and `cur` counts exactly the used queries whose range covers `i`; expired heap entries have `r < i` and can never be used again. When coverage is still short and the best available `r` is already below `i`, no query can cover `i` - the ones in the heap are expired and future ones start after `i` - so -1 is correct. The greedy choice of the maximal `r` is optimal by the exchange argument, so the number of used queries is minimal and the number discarded, `m - used = heap.size`, is maximal.

## Complexity

- **Time:** `O((n + m) log m)` - each query is pushed and popped at most once.
- **Space:** `O(n + m)` for the heap and the difference array.

## Edge cases

- `nums` all zero: no query is used, answer `m`.
- Impossible, e.g. `nums = [1,2,3,4]` with the single query `[0,3]`: -1.
- Queries ending at `n - 1`: `d[n] -= 1` needs the extra slot.
- Duplicate queries: each is a separate heap entry.
- Queries with `l` after the last index that needs coverage are simply never popped, and count as removed.
