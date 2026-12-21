You are given `n <= 10^5`. Count the total number of commas used when writing every integer from 1 to `n` in standard number formatting, where a comma is inserted after every three digits from the right and numbers below four digits carry none. The trap is to format each number and count its commas, or to loop over digit groups per number: both are unnecessary because the constraint `n < 10^6` pins the whole problem to a single comma threshold.

## Approach

A number has `floor((digits - 1) / 3)` commas. Since `n <= 10^5 < 10^6`, every number in range has at most six digits, hence at most one comma, and that comma appears exactly when the number has at least four digits, i.e. is at least 1000. So the count of numbers in `[1000, n]` is the answer: `max(0, n - 999)`.

```text
countCommas(n):
    return max(0, n - 999)
```

The invariant is that the comma count is a step function of the number of digits: 0 commas for 1-3 digit numbers, 1 comma for 4-6 digit numbers, 2 commas for 7-9 digit numbers. With `n` bounded by `10^5`, no number reaches 7 digits, so the third step is never reached and summing the per-number comma counts reduces to counting the integers from 1000 to `n`, which is `n - 999` when `n >= 1000` and 0 otherwise. For example, `n = 1002` gives 3: the numbers 1000, 1001, 1002 each carry one comma, while 998 and below carry none. The formula is exact rather than approximate because the digit-count step function is constant across the entire range `[1000, n]` under this constraint.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `n < 1000`: 0.
- `n == 999`: 0.
- `n == 1000`: 1.
- `n == 1`: 0.
- `n == 10^5`: 99001.