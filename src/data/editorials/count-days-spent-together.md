Alice and Bob each stay in Rome over an inclusive date range, given as `"MM-DD"` strings in the same non-leap year. We need the number of days both are there. The ranges can be disjoint, nested or overlap partially, so the answer is the size of the intersection. The naive traps are adding the two stays' lengths or subtracting endpoints inconsistently - month lengths differ, and both ends are inclusive, so the arithmetic is easy to get off by one. Date strings have fixed width and zero padding, so plain lexicographic comparison is also chronological comparison.

## Approach

Turn every date into a day-of-year number with a prefix table of cumulative days per month: `f = [0, 31, 59, 90, ...]`, so `day("MM-DD") = f[MM-1] + DD`. The overlap of $[a_1, a_2]$ and $[b_1, b_2]$ is $[\max(a_1, b_1), \min(a_2, b_2)]$. Since `"MM-DD"` compares like a date, take `start = max(arriveAlice, arriveBob)` and `end = min(leaveAlice, leaveBob)` directly as strings, convert both, and return `max(0, day(end) - day(start) + 1)` - the `+1` because both endpoints count, the clamp because the intersection can be empty.

```text
f = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]

day(d):
    return f[int(d[0..1]) - 1] + int(d[3..4])

start = max(arriveAlice, arriveBob)
end   = min(leaveAlice, leaveBob)
if day(start) > day(end): return 0
return day(end) - day(start) + 1
```

The conversion is exact because the prefix table sums the true month lengths of a non-leap year, and lexicographic order on zero-padded `"MM-DD"` strings matches calendar order. The intersection of two intervals is itself an interval with the latest arrival and the earliest departure, so every day counted lies in both stays and every shared day lies in it. Difference plus one counts an inclusive range exactly, and an inverted range means no shared day.

## Complexity

- **Time:** $O(1)$ - constant string work and table lookups.
- **Space:** $O(1)$ - the 12-entry prefix table.

## Edge cases

- Disjoint stays: `start > end`, answer 0.
- Ranges touching on one day: the difference is 0, answer 1.
- One stay fully inside the other: the inner range decides.
- Overlap across a month boundary: the prefix table handles it.
- February dates: the year is not a leap year, so February has 28 days.
- Identical ranges: the answer is the length of the range.
