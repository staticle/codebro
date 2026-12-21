Given an array of positive integers, count how many of them have an even number of decimal digits. The array length reaches 500 and values reach `10^5`, so speed is not the issue; the trap is in the digit count itself. Writing a loop that divides by ten without handling the final digit miscounts, and using `log10` risks floating-point error exactly at powers of ten, where the true count jumps from odd to even.

## Approach

- For each number, convert it to its decimal string representation.
- Count it if the string length is even.
- Sum the booleans and return the total.

```text
count = 0
for x in nums:
    if length(decimalDigits(x)) is even:
        count += 1
return count
```

The decimal representation of a positive integer has exactly as many characters as the number has digits, and the parity of that length is the property being asked for. An alternative is repeated integer division counting digits, but it needs a special case for zero and is no faster. Because all inputs are positive, there is no sign or zero edge case to strip. The reference solutions simply measure each number's decimal string length and test its parity, in Python and Java alike, relying on the same fact: string length is an exact digit count, unlike a logarithm.

## Complexity

- **Time:** `O(n * d)` where `d <= 6` is the maximum digit count, effectively `O(n)`; each number is formatted once.
- **Space:** `O(d)` temporary string per number, `O(1)` beyond that.

## Edge cases

- Every one-digit number has odd length and is never counted.
- `10`, `100`, `1000` alternate parity (two, three, four digits), which is exactly where a `log10`-based test can go wrong.
- `100000` is the maximum value and has six digits, so it is counted.
- Duplicates are counted independently.
- The constraints guarantee at least one element and positive values only.
