For each query point we want the length of the shortest interval containing it, where intervals are inclusive and length is `right - left + 1`. With up to $10^5$ intervals and $10^5$ queries, testing every interval against every query is $10^{10}$ operations. The naive trap is to sort intervals by length and stop at the first containing interval per query - correct but still $O(nm)$ in the worst case. Coordinates up to $10^7$ also make a per-year array feasible but wasteful; the sweep below avoids both problems.

## The key observation

Process queries in increasing order. An interval can contain the current query only if its left end is at most the query, and that eligible set grows monotonically. Once an interval's right end is below the current query, it is below every later query too, so it can be discarded for good. Among the remaining intervals, a min-heap by length gives each answer in $O(1)$ after amortized pushes and pops.

## Approach

1. Sort intervals by left endpoint.
2. Sort the query indices by query value.
3. Push every interval with `left <= x` into a min-heap of `(length, right)` as the queries advance.
4. Pop while the heap top has `right < x` - it no longer contains `x`.
5. If the heap is non-empty, its top length is the answer; otherwise record -1.
6. Restore the answers to the original query order.

```text
sort intervals by left
order = query indices sorted by queries[j]
heap = min-heap of (length, right)
i = 0
ans = [-1] * len(queries)
for j in order:
    x = queries[j]
    while i < len(intervals) and intervals[i].left <= x:
        push (intervals[i].right - intervals[i].left + 1, intervals[i].right)
        i += 1
    while heap not empty and heap.top.right < x:
        pop
    if heap not empty: ans[j] = heap.top.length
return ans
```

After the pushes, the heap contains every interval with `left <= x` that has not been popped. An interval is popped only when `right < x`, and for any later query $x' \ge x$ it also has `right < x'`, so it can never contain a later query and discarding it is safe. Expired intervals may stay buried, but an expired entry can only surface when it is smaller than everything above it, at which point it is popped; so the top is always an active interval with minimum length. Therefore the recorded length is the minimum over all intervals containing `x`, and an empty heap means none contains it, so -1 is correct. Sorting the queries does not change each query's own answer, and answers are written back by index.

## Complexity

- **Time:** $O(n \log n + m \log m)$ for sorting plus $O((n + m) \log n)$ for heap operations; each interval is pushed and popped once.
- **Space:** $O(n + m)$ for the heap, the query order and the answers.

## Edge cases

- A query covered by no interval: -1.
- Queries below every left endpoint or above every right endpoint: -1.
- Duplicate queries: each copy is answered and mapped back independently.
- A size-1 interval `[x, x]` gives length 1.
- Nested intervals: the shortest wins because the heap orders by length.
- Equal lengths: either interval is fine, only the length is recorded.
- Intervals with the same left endpoint: all are pushed together.
