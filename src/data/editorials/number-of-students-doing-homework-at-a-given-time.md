Two arrays give each student's homework interval `[startTime[i], endTime[i]]`; count how many students are working at `queryTime`. With at most 100 students and times up to 1000, the trap is overthinking it - building an event sweep or prefix sums over every time unit is unnecessary when a single pass over the pairs decides everything, and it adds off-by-one opportunities at interval endpoints. The other trap is treating the interval as half-open `[start, end)`, which would drop a student who finishes exactly at `queryTime`, even though the problem defines the interval as inclusive.

## Approach

- Pair `startTime[i]` with `endTime[i]` for every `i` - a `zip` does this index by index.
- Count a pair when `startTime[i] <= queryTime <= endTime[i]`.
- Return the count.

```text
count = 0
for i = 0 .. n-1:
    if startTime[i] <= queryTime and queryTime <= endTime[i]:
        count += 1
return count
```

A student is doing homework at `queryTime` exactly when `queryTime` lies in their inclusive interval, so each predicate is true precisely for the students that should be counted, and summing the predicates gives exactly the number working at that moment. Each interval is judged independently - overlaps between students never interact - so one comparison per student is both necessary and sufficient. The two comparisons also handle the endpoints: starting at `queryTime` counts, and finishing at `queryTime` counts, matching the inclusive definition.

## Complexity

- **Time:** $O(n)$ - one comparison per student.
- **Space:** $O(1)$ extra beyond the input.

## Edge cases

- `queryTime` before every start or after every end: returns 0.
- `queryTime` equal to a start or an end time: that student is counted (inclusive bounds).
- `startTime[i] == endTime[i] == queryTime`: counted.
- Many overlapping students: all are counted; intervals need not be disjoint.
- All intervals cover `queryTime`: returns `n`.
- The arrays always have equal length per the constraints, so a single index suffices.
