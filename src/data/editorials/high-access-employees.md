Given `(name, "HHMM")` access records all within one day, return every employee who accessed the system at least three times inside a single one-hour period. Times exactly one hour apart do not share a period, and the day does not wrap around midnight - `"0005"` and `"2350"` never count together. With at most 100 records, the only real difficulty is interpreting "one-hour period" correctly. The traps are bucketing by clock hour (a window like 08:45-09:44 straddles two buckets) and comparing every pair instead of sorting.

## The key observation

Convert each timestamp to a minute count of the day: `int(t[:2]) * 60 + int(t[2:])`. Then a one-hour period is just an interval of length strictly less than 60 - a set of accesses fits when its latest minus its earliest is `< 60`, not `<= 60`. After sorting an employee's times, it suffices to check triples of consecutive accesses: `ts[i] - ts[i - 2] < 60`.

## Approach

Group times by name, convert each to minutes, sort each group, and test every `i >= 2`:

```text
groups = map name -> list of times in minutes
ans = []
for name, ts in groups:
    sort(ts)
    if any ts[i] - ts[i-2] < 60 for i in 2 .. len(ts)-1:
        ans.append(name)
return ans
```

A name is appended at most once even if several windows qualify.

If three accesses lie in some one-hour window, take the latest of them and the two immediately before it in sorted order: those two are inside the same window, so `ts[i] - ts[i-2] <= max - min < 60`. Conversely, if `ts[i] - ts[i-2] < 60`, those three accesses themselves form a one-hour period. So the test is exactly equivalent to being high-access. The strict inequality matches the rule that exactly 60 minutes is not one period, and plain minute arithmetic automatically keeps midnight separate - no modulo is wanted.

## Complexity

- **Time:** `O(k log k)` per employee, `O(n log n)` overall - dominated by sorting the groups.
- **Space:** `O(n)` for the grouped times.

## Edge cases

- Fewer than three accesses for an employee: never high-access; the range `i >= 2` is empty.
- Repeated identical timestamps: difference `0`, so they count as within the hour.
- `"0815"` and `"0915"`: difference exactly 60, not counted together.
- `"0005"` and `"2350"`: far apart in minutes, never paired across midnight.
- Multiple employees with the same window: each is checked independently.
- The day's last accesses (`"235x"`): no wrap-around means no special handling at all.
