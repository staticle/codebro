Given a `YYYY-MM-DD` date between 1900 and 2019, return its day number in the year. The naive trap is to hardcode February as 28 days, or to use the rule "divisible by 4" - that is wrong for century years like 1900. The Gregorian rule is: leap iff divisible by 400, or divisible by 4 and not by 100.

## Approach

- Split the string and parse `y`, `m`, `d`.
- Set February to 29 days when `y % 400 == 0` or (`y % 4 == 0` and `y % 100 != 0`), else 28.
- Sum the lengths of the months before `m` from the fixed table `[31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]`.
- Add `d`.

```text
y, m, d = parse(date)
feb = leap(y) ? 29 : 28
days = [31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
return d + sum(days[0 .. m-2])
```

The day number of a date is exactly the full months elapsed before it plus the day within the month, so the prefix sum is the whole computation. February's entry only participates when `m > 2`, which is exactly when the leap day has occurred - so a leap year matters after February and never before. The 400/100/4 rule is the Gregorian definition: 97 leap years per 400 years keep the average year at 365.2425 days. Thus 2000 is leap, 1900 is not, and 2004 is.

## Complexity

- **Time:** `O(1)` - at most twelve additions.
- **Space:** `O(1)` - a twelve-element table.

## Edge cases

- `"2019-01-09"` returns 9; `"2019-02-10"` returns 41.
- `"2000-03-01"` returns 61 (leap century); `"1900-03-01"` returns 60 (non-leap century).
- `"2019-12-31"` returns 365; a leap year's December 31 returns 366.
- January 1 returns 1.
- February 29 is only possible in leap years, and then returns 60.
