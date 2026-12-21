Each query asks for a room whose size is at least `minSize` and whose id is as close as possible to `preferred`, breaking ties toward the smaller id. With up to $10^5$ rooms and $10^4$ queries, checking every room per query is about $10^9$ comparisons - too slow. The naive trap is filtering rooms per query and rescanning for the closest id, repeating work as the threshold changes; another is comparing distances with `<` and losing the smaller-id tie-break.

## The key observation

As `minSize` increases, the set of eligible rooms only shrinks. Processed in increasing order of `minSize`, eligibility is monotone, so one ordered structure of eligible ids can be maintained: rooms leave it once and never return. Inside a sorted set of ids, the closest id to `preferred` is either the smallest id $\ge$ `preferred` or the largest id $<$ `preferred`; any other id is farther on the same side.

## Approach

1. Sort rooms by size ascending.
2. Sort query indices by `minSize` ascending.
3. Insert every room id into an ordered multiset.
4. For each query in that order, advance a pointer over the sorted rooms while `rooms[i].size < minSize`, erasing each id from the multiset.
5. If the pointer reached the end, every remaining query is impossible: leave them at -1 and stop.
6. Otherwise take `it = lower_bound(preferred)`; if it exists, it is the candidate above.
7. If `it` is not the beginning, step back once and replace the answer when the distance is smaller or equal - equal distance means the smaller id wins, and this candidate is smaller.
8. Write the answers back by original index.

```text
sort rooms by size ascending
order = query indices sorted by queries[j].minSize ascending
ids = ordered multiset of all room ids
ans = [-1] * len(queries)
i = 0
for j in order:
    while i < len(rooms) and rooms[i].size < queries[j].minSize:
        ids.erase(rooms[i].id); i += 1
    if i == len(rooms): break
    it = ids.lower_bound(queries[j].preferred)
    if it != end: ans[j] = *it
    if it != begin:
        --it
        if ans[j] == -1 or abs(*it - preferred) <= abs(ans[j] - preferred):
            ans[j] = *it
return ans
```

When query `j` is handled, the set contains exactly the ids of rooms whose size is at least `queries[j].minSize`: rooms below the threshold have been removed, and because the queries are sorted by threshold, no removed room can qualify again. Among a sorted set, the minimum of $|id - p|$ is attained at the predecessor or the successor of $p$: ids on either side are ordered by distance from $p$, so the nearest on each side is the boundary element. The code examines both. On equal distance the `<=` comparison keeps the predecessor, which has the smaller id, matching the required tie-break. Queries left at -1 have no eligible room; the early break is valid because later thresholds are even larger.

## Complexity

- **Time:** $O((n + k) \log n)$ - sorting rooms and queries, one multiset erase per room, one `lower_bound` per query.
- **Space:** $O(n + k)$ for the multiset, the ordered query indices and the answers.

## Edge cases

- No room large enough for a query (or for all later queries): -1.
- The exact preferred id is present: distance 0, chosen immediately.
- Two rooms at equal distance: the smaller id wins.
- Several rooms share a size: the multiset keeps every id.
- `minSize` smaller than every room size: the full set is searched.
- One room: either its id or -1.
- Equal query thresholds: no room is removed between them.
