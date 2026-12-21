For each query, find the maximum beauty among items whose price is at most the query, or 0 if none qualify. Items and queries both reach $10^5$, so scanning all items per query is $10^{10}$ operations - the naive trap. Two standard fixes exist: sort items, keep a running maximum of beauty, and binary search each query; or, as the reference does, answer everything offline in one sweep. The sweep is the same complexity without a separate prefix-maximum array plus search.

## Approach

Sort items by price. Sort query indices by query value, so queries are answered in increasing order. Walk the sorted queries with a pointer `i` into the items and a running `mx`: before answering a query, advance `i` over every item whose price is at most it, updating `mx`. Then `mx` is the answer for that query, written into `ans[j]` at the query's original index.

```text
items.sort()                      # by price
order = indices 0 .. q-1 sorted by queries[j]
ans = [0] * q
i = 0
mx = 0
for j in order:
    while i < len(items) and items[i][0] <= queries[j]:
        mx = max(mx, items[i][1])
        i += 1
    ans[j] = mx
return ans
```

Queries are processed in non-decreasing order and the pointer only moves forward, so when a query is answered every item with price at most it has been admitted, and no item with larger price has. `mx` is therefore exactly the maximum beauty among admissible items (0 when none), which is the definition of the answer. Because items are sorted by price, the pointer always admits a prefix: no item is skipped while a more expensive one is taken. Each query is written once, at its original index, so the result matches the input order.

## Complexity

- **Time:** `O(m log m + q log q)` for sorting `m` items and `q` queries, plus the linear sweep.
- **Space:** `O(m + q)` for the sorted query order and the answer array.

## Edge cases

- A query smaller than every price: `mx` stays 0.
- Duplicate prices: all are admitted together; the running maximum keeps the best beauty.
- Duplicate queries: each is answered with the same `mx`.
- A query above every price: the global maximum beauty.
- Items with equal price but different beauty: their relative order is irrelevant thanks to the running maximum.
- One item and one query: either that beauty or 0.
