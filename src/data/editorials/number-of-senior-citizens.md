Each element of `details` is a fixed 15-character record: 10 characters of phone number, 1 gender character, 2 age digits, then 2 seat characters. We must count passengers strictly older than 60. The constraint that matters is the fixed layout - because every record has the same shape, the age always sits at the same offsets, and no parsing of the surrounding fields is needed. The naive traps are converting the entire string to a number (it is `NaN`), reading the wrong offsets (the age starts after the phone number *and* the gender character, at indices 11 and 12), or using `>= 60` when the problem says strictly more than 60.

## Approach

Extract the two age characters and compare numerically:

```text
count = 0
for each record x in details:
    age = number(x[11:13])
    if age > 60: count += 1
return count
```

The reference JavaScript solution is a filter: `details.filter(x => +x.slice(11, 13) > 60).length`. The unary `+` converts `"75"` to `75`; leading zeros such as `"07"` parse as decimal 7, not octal. Python's `sum(int(x[11:13]) > 60 for x in details)` is the same predicate with the boolean summed as 0 or 1.

The correctness argument: by the stated layout, positions 0-9 are the phone number, position 10 is gender, positions 11-12 are the age, positions 13-14 are the seat. The slice therefore extracts exactly the age digits, numeric conversion yields exactly the passenger's age, and `> 60` is exactly the required strict predicate. Filtering keeps precisely the records satisfying it, and `.length` counts them - so the result is the number of passengers older than 60, with gender and seat never consulted.

## Complexity

- **Time:** $O(n)$ - one constant-length slice and conversion per record.
- **Space:** $O(1)$ extra with a running count; the reference's `filter` materializes the $k$ matching records, $O(k) \le O(n)$.

## Edge cases

- Age exactly 60: not counted - the comparison is strict.
- Age with a leading zero, e.g. `"07"`: numeric conversion gives 7.
- No passengers over 60: returns 0.
- All passengers over 60: returns `n`.
- Gender `'M'`, `'F'` or `'O'` at index 10: irrelevant to the extraction, but it is why the age starts at 11 rather than 10.
- Single record: the loop/filter handles it like any other.
