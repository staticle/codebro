Events `[index, time]` arrive sorted by time; a press takes the time since the previous press, and the first press takes its absolute time. Return the index with the longest press, smallest index on ties. With at most 1000 events the only real risks are off-by-one indexing and the tie-break: the duration belongs to the button of the later event, and equal durations must keep the smaller index.

## Approach

Keep the best index and duration seen so far, initialized from the first event (duration = its time). Scan consecutive pairs, compute the difference, and update when the new duration is strictly larger, or equal and the new index is smaller. The array is already sorted, so one pass is enough.

```text
ans, best = events[0]
for k in 1..len(events)-1:
    i, t2 = events[k]
    d = t2 - events[k-1][1]
    if d > best or (d == best and i < ans):
        ans, best = i, d
return ans
```

Invariant: after processing event `k`, `best` is the maximum duration among the first `k + 1` events and `ans` is the smallest button index achieving it. The first event is the base case with its time as duration; each step compares the one new duration against the invariant's maximum, and the tie rule only replaces on a strictly smaller index, so the invariant is preserved. At the end it covers all presses.

## Complexity

- **Time:** `O(n)` - one pass over the events.
- **Space:** `O(1)` - two scalars.

## Edge cases

- A single event: its index is returned with its time as duration.
- Ties: the smaller index wins even if it appeared later.
- The first press is often the longest, since its duration is an absolute time.
- The same button pressed repeatedly: each press competes independently.
- Equal consecutive times: a zero duration simply never beats a positive one.
