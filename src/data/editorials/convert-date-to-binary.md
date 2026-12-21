Given a valid Gregorian date as `"yyyy-mm-dd"`, convert the year, month and day separately to binary without leading zeros and join them with dashes. There is nothing to optimize - the whole difficulty is in the details. The month and day fields are zero-padded decimal strings, so they must be parsed as numbers first, and the binary output must not preserve that padding. A second trap is treating the date as one large number instead of three independent fields.

## Approach

Split the string on `-`, parse each part as an integer, format it in base 2, and join the results with `-`. The reference does this per field: Python formats with `f"{int(s):b}"`, Java uses `Integer.toBinaryString`, and C++ converts through `bitset` and strips leading zeros by starting at the first `'1'`.

```text
convertDateToBinary(date):
    parts = split(date, '-')
    return join('-', [binary(int(p)) for p in parts])
```

The format fixes the field boundaries - four characters for the year, two each for month and day - and each field is an independent decimal numeral. Parsing removes the zero padding, and the base-2 representation is unique and has no leading zeros by definition; joining in the original order reconstructs the required `year-month-day` shape. No carries or interactions exist between the fields, so handling them separately is exact.

## Complexity

- **Time:** `O(1)` - at most 10 characters, and each number is at most 2100 (12 bits).
- **Space:** `O(1)` - the output is at most a few dozen characters.

## Edge cases

- `"1900-01-01"` becomes `"11101101100-1-1"` - the zero-padded fields collapse to `1`.
- `"2080-02-29"` (leap day) becomes `"100000100000-10-11101"`.
- Two-digit months and days convert directly, e.g. `"2021-12-31"` becomes `"11111100101-1100-11111"`.
- The year is always at least 1900, so it always has at least 11 bits; there is no year zero to special-case.
- Day `1` through `31` and month `1` through `12` are never zero, so no field produces an empty binary string.
- The input is guaranteed valid, so no calendar or leap-year logic is needed.
