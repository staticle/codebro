Convert a date written as `Day Month Year` - for example `"20th Oct 2052"` - into the numeric form `"2052-10-20"`. The input is guaranteed valid, so the whole job is token normalization: strip the ordinal suffix from the day, map the month abbreviation to a number, and zero-pad both. The traps are fiddly string surgery and using a general date parser, which can guess a locale or timezone and misread an otherwise unambiguous string.

## Approach

- Split the string on spaces into `[day, month, year]`.
- Day: drop the last two characters (`st`, `nd`, `rd` or `th`) and zero-pad the rest to two digits.
- Month: look the three-letter abbreviation up in an ordered table - the reference uses the index in `" JanFebMarAprMayJunJulAugSepOctNovDec"` divided by 3 plus 1 - then zero-pad.
- Year: already four digits, use it as is.
- Join `year-month-day` with hyphens.

```text
parts = date.split()
year  = parts[2]
month = monthNumber(parts[1])   # 1..12
day   = int(parts[0][:-2])      # remove "st"/"nd"/"rd"/"th"
return year + "-" + pad2(month) + "-" + pad2(day)
```

Because the input is guaranteed valid, the three tokens always have the documented shapes: the month is one of the twelve abbreviations, so the table lookup is total and returns `1..12`; the day always ends in exactly one of the four two-letter suffixes, so removing two characters leaves its decimal value; and the year is already four digits. Padding each numeric field to two digits produces exactly `YYYY-MM-DD`, and separate fields cannot collide because each is fixed-width.

## Complexity

- **Time:** `O(1)` for the fixed-shape input, or `O(L)` in the input length `L`.
- **Space:** `O(1)` auxiliary.

## Edge cases

- Single-digit days such as `6th` become `06`.
- Suffixes `1st`, `2nd`, `3rd`, `31st` are all exactly two characters.
- Months at both ends of the table: `Jan` maps to `01`, `Dec` to `12`.
- Years at the 1900 and 2100 boundaries need no special handling.
- Three-letter abbreviations are unique, so `Mar` and `May` cannot be confused.
