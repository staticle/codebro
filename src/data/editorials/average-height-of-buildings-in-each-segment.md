Each building covers the half-open segment `[start, end)` with a constant height. Describe the covered part of the street with the minimum number of non-overlapping half-open segments such that each segment's average height (integer division of the height sum by the number of buildings) is constant. Coordinates go up to 10^8, so the naive trap of painting every unit position is impossible, and intersecting all building pairs is `O(n^2)`. The key constraint is that the average can only change where a building starts or ends.

## The key observation

Between two consecutive endpoint coordinates the set of active buildings does not change, so the average height is constant on that interval. A sweep over the endpoints therefore produces exactly the elementary pieces, and adjacent pieces with the same average can be glued back together. For the half-open segment `[start, end)` the building is active at `start` and gone at `end`, so the sweep removes it at `end`, not at `end + 1`.

## Approach

- Keep two event maps: `cnt` tracks how many buildings start or end at a coordinate, and `d` tracks the height sum delta.
- For each `[start, end, height]`, add `+1` to `cnt[start]` and `-1` to `cnt[end]`, and `+height` to `d[start]` and `-height` to `d[end]`.
- Sweep the sorted event coordinates, maintaining `s` (sum of active heights), `m` (number of active buildings) and the previous coordinate `last`.
- Before applying the events at key `k`, if `m > 0` emit `[last, k)` with average `s // m`. If the previous emitted segment has the same average and ends exactly at `last`, extend it to `k` instead of appending a new one.
- Apply the events, move `last` to `k`, and return the list.

```text
cnt = {}, d = {}
for start, end, height in buildings:
    cnt[start] += 1;  cnt[end] -= 1
    d[start] += height;  d[end] -= height

s = 0; m = 0; last = -1; ans = []
for k in sorted(keys(d)):
    if m > 0:
        avg = s // m
        if ans is not empty and ans[-1].avg == avg and ans[-1].right == last:
            ans[-1].right = k
        else:
            ans.push([last, k, avg])
    s += d[k]
    m += cnt[k]
    last = k
return ans
```

The invariant at the top of each iteration is that `s` and `m` are the height sum and count of the buildings covering `[last, k)`. It holds initially (nothing is covered) and is preserved because every building contributes its `+height`/`+1` at its start and the opposite at its end, so the state after processing key `k` describes the interval starting there. Since the active multiset is constant between events, `[last, k)` is a maximal piece of constant average. Merging neighbors with equal integer average is valid: a true average in `[a, a+1)` on both parts gives a weighted average still in `[a, a+1)`, whose floor remains `a`. The `right == last` guard prevents a merge across an uncovered gap, where no segment was emitted.

## Complexity

- **Time:** `O(n log n)` - sorting at most `2n` event coordinates, then one linear sweep.
- **Space:** `O(n)` for the two event maps and the output.

## Edge cases

- A single building produces one segment.
- Gaps with no buildings are never emitted, and they break any merge (the `right == last` guard).
- The average truncates: heights 2 and 3 over two buildings average 2.
- Touching buildings merge only when their average is equal.
- Multiple buildings sharing an endpoint are aggregated by the maps before the sweep.
- Negative averages cannot occur because heights are positive.
