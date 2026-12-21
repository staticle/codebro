Obstacles are dropped one at a time at unique coordinates on an infinite plane. After each insertion, report the Manhattan distance of the `k`-th nearest obstacle, or `-1` while fewer than `k` obstacles exist. With up to `2 * 10^5` queries, collecting every distance and sorting after each query is `O(q^2 log q)` - the naive trap. Only the `k` smallest distances ever matter, and those can be maintained incrementally with a bounded heap.

## Approach

Keep a max-heap holding at most the `k` smallest distances seen so far. For each query compute `dist = |x| + |y|`, push it, and if the heap now holds more than `k` entries pop the largest. When the heap holds exactly `k` entries its maximum is by definition the `k`-th smallest distance; otherwise there are fewer than `k` obstacles and the answer is `-1`. Python only provides a min-heap, so the reference pushes `-dist` and negates when reading.

```text
resultsArray(queries, k):
    heap = empty max-heap
    ans = []
    for (x, y) in queries:
        push(heap, abs(x) + abs(y))
        if size(heap) > k:
            pop(heap)
        ans.append(heap.top() if size(heap) == k else -1)
    return ans
```

The invariant is that after query `i` the heap contains exactly the `min(k, i + 1)` smallest distances among all obstacles created so far. Pushing adds the new one; when the size exceeds `k`, the popped element is the largest, which cannot belong to the `k` smallest. Its maximum is therefore the `k`-th order statistic. Equal distances are interchangeable for an order statistic, so ties across distinct obstacles are harmless.

## Complexity

- **Time:** `O(q log k)` - one push and at most one pop per query.
- **Space:** `O(k)` for the heap, plus `O(q)` for the answers.

## Edge cases

- Fewer than `k` obstacles so far: `-1`.
- `k = 1`: the heap keeps only the nearest distance, i.e. a running minimum.
- `k` larger than the total number of queries: every answer is `-1`.
- Duplicate distances from different coordinates: they count as separate obstacles, and the order statistic treats them accordingly.
- Negative coordinates: `abs` is applied to each component.
- Distance up to `2 * 10^9`, which still fits a signed 32-bit integer (max `2.147 * 10^9`), though 64-bit is safer in general.
- An obstacle at the origin has distance `0` and can become the answer immediately.
