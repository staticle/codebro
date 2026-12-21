Two arrays of length `n` describe items, and each query `[x, y]` asks for the largest `nums1[j] + nums2[j]` among items with `nums1[j] >= x` and `nums2[j] >= y`, or `-1` if none exists. With `n` and the number of queries up to 100000, checking every item per query is too slow. The naive trap is sorting by one coordinate and then scanning the other, which still degenerates to quadratic time.

## The key observation

Two thresholds suggest processing queries offline. Sort queries by `x` descending and insert items as their `nums1` becomes large enough. The active set then only grows, and each query reduces to: among active items, maximize `nums1 + nums2` subject to `nums2 >= y`. That is a suffix query in `nums2` order, which a Fenwick tree over compressed `nums2` values answers in logarithmic time if it stores prefix maxima.

## Approach

Sort the items by `nums1` descending and the query indices by `x` descending. Sort a copy of `nums2` and map a value `v` to rank `r = n - lower_bound(nums2, v)`, so larger values get smaller ranks and `nums2 >= y` becomes a prefix of ranks. For each query, insert every item whose `nums1 >= x` at its rank with value `nums1 + nums2`, then read the prefix maximum up to the rank of `y`.

```text
maximumSumQueries(nums1, nums2, queries):
    items = sorted(zip(nums1, nums2), by first descending)
    sorted2 = sort(copy of nums2)
    order = indices of queries sorted by x descending
    bit = Fenwick tree of size n, initialized to -1
    ans = [-1] * len(queries)
    j = 0
    for i in order:
        x, y = queries[i]
        while j < n and items[j].first >= x:
            r = n - lower_bound(sorted2, items[j].second)
            bit.update(r, items[j].first + items[j].second)
            j += 1
        ans[i] = bit.query(n - lower_bound(sorted2, y))
    return ans
```

Because queries are handled in descending `x`, after the insertions the tree holds exactly the items with `nums1 >= x`, each stored at the rank of its `nums2`. The tree's prefix maximum up to `k` is the largest stored sum among ranks at most `k`, which are precisely the active items with `nums2 >= y`. So each answer is the required maximum, and the `-1` initial value reports that no item qualified. Every item is inserted once and every query is answered once.

## Complexity

- **Time:** $O((n + q) \log n)$ after the $O(n \log n + q \log q)$ sorts, where `q` is the number of queries.
- **Space:** $O(n + q)$ for the tree, the sorted copy and the reordered queries.

## Edge cases

- No item satisfies both thresholds: the tree returns `-1`.
- `y` above every `nums2`: rank is 0 and the answer is `-1`.
- Duplicate `nums2` values: they share a rank, and the maximum update keeps the best sum.
- Duplicate `nums1` values: they are inserted together.
- `x` below every `nums1`: all items are active.
- `x` above every `nums1`: no item is active.
- Sums up to $2 \cdot 10^9$: still fit a signed 32-bit integer, but 64-bit is safer.
