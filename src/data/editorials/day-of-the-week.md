Given a valid date as three integers `day`, `month` and `year` between 1971 and 2100, return the English name of its weekday. The problem hands us one anchor: January 1, 1971 was a Friday. Everything else is calendar arithmetic - count the days between the anchor and the date, then take the count modulo 7. The naive trap is off-by-one errors: including or excluding the anchor day, forgetting the extra February day, or testing leap years with `year % 4 == 0` alone, which wrongly makes 2100 a leap year.

## Approach

The reference counts whole years, then months, then days. Starting at 1971, it adds 366 for each leap year before `year` and 365 otherwise. It then adds the lengths of all months preceding `month` from a fixed table, plus one extra day if February has passed and the target year is leap. Finally `day - 1` moves from the first of the month to the requested day. The total is the number of days elapsed since the anchor. Since Friday is index 5 in a Sunday-first array, the answer is `week[(days + 5) % 7]`.

```text
week = [Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday]
days = 0
for y = 1971 to year - 1:
    days += leap(y) ? 366 : 365
month_days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
for m = 1 to month - 1:
    days += month_days[m - 1]
    if m == 2 and leap(year):
        days += 1
days += day - 1
return week[(days + 5) % 7]

leap(y) = (y % 4 == 0 and y % 100 != 0) or y % 400 == 0
```

Each term counts exactly the calendar days it claims: a full year contributes its real length, each earlier month its real length (with February corrected for the target year), and `day - 1` the offset inside the current month. By induction `days` is the exact difference between the date and January 1, 1971. Weekdays repeat every 7 days, so `(days + 5) % 7` maps the anchor's Friday (index 5) to the right entry; every input is after the anchor, so no negative modulo arises.

## Complexity

- **Time:** `O(year - 1971 + month)` - at most 130 year steps plus 12 month steps, constant in practice.
- **Space:** `O(1)` - one weekday table and one month table.

## Edge cases

- January 1, 1971: zero elapsed days, returns Friday.
- February 29, 2000: 2000 is leap because it is divisible by 400.
- March 1, 2100: 2100 is not leap (divisible by 100 but not 400), so February has 28 days.
- `month = 1`: the month loop never runs, only the day offset applies.
- A leap day itself: the corrected February length plus `day - 1` lands on the right weekday.
