Given a year and a month, return how many days that month has. The constraint range `1583 <= year <= 2100` matters: it starts just after the Gregorian calendar reform, so the Gregorian rules apply uniformly and there is no Julian-calendar special case to worry about. The naive trap is a leap check of `year % 4 == 0`, which reports 29 days for February 1900 - wrong, because 1900 is divisible by 100 but not by 400. February is the only month whose length depends on the year, so the whole problem reduces to one correct leap-year test plus a twelve-entry lookup table.

## Approach

- Compute `leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0`.
- Build a 13-entry table indexed by month, with a sentinel at index 0 so the 1-based month indexes directly: `31`, February (`29` if leap else `28`), `31`, `30`, `31`, `30`, `31`, `31`, `30`, `31`, `30`, `31`.
- Return `days[month]`.

Every reference solution is this same idea. The Erlang version matches on the month and the leap flag instead of building an array, and the Go and Kotlin versions choose the February value before constructing the slice, but the logic is identical.

```text
leap = (year mod 4 == 0 and year mod 100 != 0) or year mod 400 == 0
feb = 29 if leap else 28
days = [0, 31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
return days[month]
```

This is correct because the leap test is exactly the Gregorian definition: a year is leap when divisible by 4, except century years, which are leap only when divisible by 400. The table lists the standard lengths for each month, with February computed from that test, and the constraints guarantee the month is between 1 and 12, so the index is always valid.

## Complexity

- **Time:** `O(1)` - one leap test and one array lookup.
- **Space:** `O(1)` - at most 13 integers.

## Edge cases

- February 1900: 28 days (century year not divisible by 400).
- February 2000: 29 days (divisible by 400).
- February 1992: 29 days (divisible by 4, not a century year).
- Non-February months ignore the year entirely - July 1992 is 31 days.
- February 2100: 28 days, since 2100 is another non-leap century year.
