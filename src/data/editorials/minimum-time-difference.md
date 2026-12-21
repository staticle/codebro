Given times like `"23:59"` and `"00:00"`, return the smallest difference in minutes between any two of them. The clock is circular, and that is the constraint that matters: after sorting the times, the smallest gap can wrap from the last time of the day to the first - `"23:59"` and `"00:00"` differ by one minute, not by 1439. The naive trap is comparing only consecutive entries in sorted order and forgetting the wrap-around, or missing that repeated times give a difference of zero. There is also a pigeonhole fact worth exploiting: a day has only 1440 distinct minutes, so more than 1440 entries must repeat.

## Approach

- If there are more than 1440 time points, return `0`: two of them share a minute.
- Convert each `"HH:MM"` to `60 * HH + MM`.
- Sort the minutes.
- Append `first + 1440`, a virtual copy of the earliest time on the next day.
- Return the minimum difference between consecutive entries of this expanded list.

```text
if len(timePoints) > 1440: return 0
nums = sorted(60 * hh + mm for each time)
nums.append(nums[0] + 1440)
return min(b - a for a, b in consecutive pairs of nums)
```

This works because on a circle the closest pair must be adjacent in sorted order. Any non-adjacent pair has a circular distance equal to a sum of one or more gaps in each direction, and every such sum is at least the smallest single gap. Adding `first + 1440` turns the wrap-around gap into an ordinary adjacent difference, so one `min` over all adjacent pairs covers every possibility. The early return is exact: with more than 1440 points two entries share a minute, and their difference is `0`.

## Complexity

- **Time:** `O(n log n)` for sorting (`O(1)` when the pigeonhole early return fires), `O(n)` for the scan.
- **Space:** `O(n)` for the list of minutes.

## Edge cases

- Two times only, `["23:59", "00:00"]`: answer `1` via the wrap gap.
- Duplicates, `["00:00", "23:59", "00:00"]`: answer `0`.
- More than 1440 entries: answer `0` without sorting.
- All times equal: answer `0`.
- `["00:00", "12:00"]`: answer `720`, the wrap and the forward gap are equal.
- Times exactly one minute apart across midnight are handled by the appended copy.
