Given two valid dates in `YYYY-MM-DD` form between 1971 and 2100, return the absolute number of days between them. The naive traps are off-by-one errors from counting inclusively, month arithmetic that ignores varying month lengths, and leap years - or just calling a date library, which programming-contest rules forbid. The reliable route is to convert each date to a plain day counter.

## The key observation

Map every date to a single integer: the number of days elapsed since a fixed baseline such as 1971-01-01. The calendar is a strict sequence of days, so this mapping is strictly increasing, and the distance between two dates is simply the absolute difference of their counters. No case analysis on which date is earlier is needed.

## Approach

- `isLeap(y)` is `y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)`.
- `daysInMonth(y, m)` is the usual table, with February getting 29 on leap years.
- `toDays(date)` parses the three fields and returns the day offset: 365 or 366 for each year from 1971 to `year - 1`, plus the lengths of months 1 to `month - 1` of that year, plus the day itself.
- Return `abs(toDays(date1) - toDays(date2))`.

```text
isLeap(y) = y mod 4 == 0 and (y mod 100 != 0 or y mod 400 == 0)
daysInMonth(y, m) = table[m - 1], with table[1] = 28 + isLeap(y)

toDays(date):
    y, m, d = parse(date)
    total = 0
    for yy in 1971 .. y - 1: total += 365 + isLeap(yy)
    for mm in 1 .. m - 1: total += daysInMonth(y, mm)
    return total + d

return abs(toDays(date1) - toDays(date2))
```

`toDays` counts exactly the days before the given date since the baseline: complete years, then complete months of the final year, then days of the final month. Adjacent dates differ by exactly one in the counter, so by induction the counter difference equals the number of days between the dates, and the absolute value makes the answer independent of argument order. The reference alternates between adding `d` and `d - 1`; either convention is fine because both dates use the same one and only the difference matters.

## Complexity

- **Time:** $O(Y + M)$ with $Y \le 130$ years and $M \le 12$ months - constant work per call, effectively $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- Equal dates: difference 0.
- Reversed arguments: handled by `abs`.
- Leap day, e.g. 2020-02-29: February has 29 days only in leap years.
- Century years: 2000 is a leap year, 2100 is not.
- Crossing a year boundary, e.g. 2019-12-31 to 2020-01-15: 15 days.
