Two people each offer a set of disjoint available intervals, unsorted, and we need the earliest common interval of length `duration`. Checking every pair is $O(mn)$ - up to $10^8$ pairs - which is the naive trap. The disjointness constraint is what makes a sorted two-pointer sweep both correct and fast.

## Approach

- Sort both slot lists by start. Because each person's slots are disjoint, sorting by start also sorts by end.
- Keep pointers `i` and `j` into the two lists. The overlap of the current pair is `[max(starts), min(ends)]`.
- If that overlap is at least `duration`, return `[start, start + duration]`, where `start` is the overlap's start. The overlap may be longer than needed, and the earliest valid meeting begins as early as possible.
- Otherwise, advance the pointer whose slot ends first (on a tie, advance `j`). That slot ends before the other current slot, and every later slot of the other person starts after the current one ends, so the discarded slot can never overlap any of them.
- If either list is exhausted, return `[]`.

```text
sort slots1, sort slots2
i = j = 0
while i < len(slots1) and j < len(slots2):
    start = max(slots1[i][0], slots2[j][0])
    end = min(slots1[i][1], slots2[j][1])
    if end - start >= duration:
        return [start, start + duration]
    if slots1[i][1] < slots2[j][1]:
        i += 1
    else:
        j += 1
return []
```

Discarding is safe: if `slots1[i]` ends before `slots2[j]`, then for every `j' > j` we have `slots2[j'].start > slots2[j].end > slots1[i].end`, so no future pair can overlap it, and pairs with earlier `j` were already examined. The overlap start `max(slots1[i][0], slots2[j][0])` is non-decreasing as pointers advance, since both start sequences are sorted. So overlaps are visited in non-decreasing start order, no possible pair is skipped, and the first overlap that fits is the earliest valid meeting. Returning `start + duration` stays inside the overlap because its length is at least `duration`.

## Complexity

- **Time:** `O(m log m + n log n)` for the two sorts, then `O(m + n)` for the sweep.
- **Space:** `O(1)` extra beyond the in-place sorting.

## Edge cases

- No common time - returns `[]`.
- Overlap exactly `duration` - accepted, since the test is `>=`.
- Touching slots such as `[0, 5]` and `[5, 10]` - the overlap has length zero, rejected because `duration >= 1`.
- One slot containing the other - the shorter end decides which pointer advances.
- Unsorted input - handled by sorting first.
- Coordinates up to `10^9` - differences still fit comfortably in 64-bit integers.
