Each video has a creator, an id and a view count. A creator's popularity is the total views of all their videos. Return, for every creator tied at the maximum popularity, the id of their most viewed video - breaking ties by the lexicographically smallest id. The traps: ids are not unique, so a video must be tracked by position rather than by id, and a creator's best video is not necessarily their latest or first.

## Approach

Two hash maps in one pass:

- `total[creator] += views` accumulates popularity.
- `best[creator]` stores the index of the creator's best video, replaced whenever the new video has more views, or equal views and a smaller id.

Then take the maximum popularity and collect `[creator, ids[best[creator]]]` for every creator achieving it.

```text
total = {}, best = {}
for k = 0..n-1:
    c, id, v = creators[k], ids[k], views[k]
    total[c] += v
    if c not in best
       or views[best[c]] < v
       or (views[best[c]] == v and ids[best[c]] > id):
        best[c] = k
mx = max(total.values())
answer = []
for c in total:
    if total[c] == mx:
        answer.append([c, ids[best[c]]])
return answer
```

By induction, after processing the first $k$ videos `total[c]` is the popularity of $c$ among them and `best[c]` is the index maximizing the pair (views, −id) lexicographically: the update replaces the stored index only on a strictly better pair, and equal pairs keep the earlier index, which has the same id anyway. At the end, `total` holds true popularities and `best` holds each creator's required video. Filtering on the maximum popularity yields exactly the requested entries; their order is irrelevant per the statement.

## Complexity

- **Time:** $O(n)$ expected - hash operations are constant expected time.
- **Space:** $O(n)$ - two maps with at most one entry per creator.

## Edge cases

- A popularity tie: all tied creators appear in the answer.
- A view-count tie for one creator: the smaller id wins.
- The same id used by two videos: compared per video index, not per id.
- Zero views everywhere: every creator is tied and the answer includes all of them.
- One video: its creator is the only entry.
