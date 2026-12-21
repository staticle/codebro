For each index i, return the length of the longest non-decreasing subsequence ending at i: obstacles are chosen in order from indices 0..i, index i must be included, and each chosen height must be at least the previous one. With n up to 10^5, the O(n^2) DP that tries every earlier index is the trap; the transition only needs a maximum over a prefix of heights.

## The key observation

The recurrence is `ans[i] = 1 + max(ans[j])` over `j < i` with `obstacles[j] <= obstacles[i]`. That is a prefix-maximum query over values: compress heights to ranks and let a Fenwick tree store, at each rank, the best course length seen so far. A query over ranks `<= h` then answers the transition in `O(log n)`. Equal heights must be included, so the rank uses `lower_bound` and the query is inclusive.

## Approach

- Sort a copy of `obstacles`; `lower_bound(h) + 1` gives the 1-based rank of h (duplicates share a rank).
- Maintain a Fenwick tree for prefix maxima: `query(x)` walks `x -= x & -x` taking the maximum; `update(x, v)` walks `x += x & -x` raising stored maxima.
- For each height in order: `i = rank(h)`, `best = query(i) + 1`, record it, then `update(i, best)`.

```text
sorted = sort(obstacles)
tree = Fenwick(n)          // prefix maximum
ans = []
for h in obstacles:
    i = lower_bound(sorted, h) + 1
    best = tree.query(i) + 1
    ans.push(best)
    tree.update(i, best)
return ans
```

The invariant is that after k elements, for every rank r, `query(r)` equals the maximum `ans[j]` over processed `j` with rank ≤ r. An update at rank i writes its value into every Fenwick node whose prefix range covers i, so the value appears in exactly the queries with r ≥ i and in no others. Therefore `best` is the longest course ending at a previous position whose height is ≤ the current height, and adding the current obstacle gives the longest course ending here. Non-decreasing order (equality allowed) is exactly what the inclusive query encodes.

## Complexity

- **Time:** `O(n log n)` - one binary search, query and update per obstacle.
- **Space:** `O(n)` - the compressed copy, the tree and the answer.

## Edge cases

- Strictly increasing input: answers are `1, 2, ..., n`.
- All heights equal: each answer is `i + 1`, because equal heights may follow one another.
- Strictly decreasing input: every answer is 1.
- Single obstacle: `[1]`.
- Duplicate heights share one rank and see each other's updates, which is the intended non-decreasing rule.
- Heights up to 10^7 are irrelevant after compression.
