Each rainy day fills a lake; a lake that is already full floods. On each dry day we must pick exactly one lake to empty, and we return those choices - or an empty array when no choice can avoid every flood. Lake ids go up to 10^9, so nothing can be indexed by lake; the constraint that matters is the ordering of rainy days for the same lake. The naive trap is to dry "any full lake" on a dry day: when two lakes will rain again, the one whose next rain comes first must be emptied first, and a choice that ignores deadlines can strand a later rain.

## Approach

- Fill the answer with `-1` for rainy days; keep a sorted set of dry-day indices and a map from lake to its most recent rainy day.
- On a rainy day for lake `v`: if `v` rained before, find the smallest dry day strictly after that previous rain. If none exists, return `[]`. Otherwise assign that dry day to `v` and remove it from the set. Then record `i` as `v`'s latest rain.
- On a dry day: add its index to the set and write a placeholder `1`. Any lake works when the day is never claimed - drying an empty lake changes nothing.

```text
ans = [-1] * n
dry = sorted set of indices where rains[i] == 0
last = {}
for i, v in enumerate(rains):
    if v > 0:
        if v in last:
            t = smallest element of dry greater than last[v]
            if t is none: return []
            ans[t] = v
            dry.remove(t)
        last[v] = i
    else:
        dry.add(i)
        ans[i] = 1
return ans
```

A lake raining at days `p < q` must be dried somewhere strictly between them, so when `q` arrives the dry days in that window are the resource to spend. Choosing the earliest available one is optimal: if a schedule uses a later day `t'` for this lake, swapping to the earlier day `t` is still valid - the lake stays empty until `q` either way - and leaves `t'` free, so it can only help future rains. If the window contains no dry day, no schedule can save this lake, so returning `[]` is correct. Placeholder dry days are safe because they are only left when no later rain needed them.

## Complexity

- **Time:** `O(n log n)` - each day is inserted into and removed from the sorted set at most once.
- **Space:** `O(n)` for the set, the map and the answer.

## Edge cases

- No repeated lake and no dry days: every entry is `-1`.
- `[1, 2, 0, 1, 2]`: `[]`, one dry day cannot serve both windows.
- A dry day exactly between two rains of a lake: it must be used there.
- A lake that rains once: never needs drying.
- `[1, 1]`: `[]`, the flood is unavoidable.
- Trailing dry days: assigned lake `1` as a harmless placeholder.
- Large lake ids: handled by the hash map.
