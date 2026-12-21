Given a positive integer array, compute the element sum (the sum of the numbers) and the digit sum (the sum of every decimal digit that appears in the numbers), then return their absolute difference. The constraints are tiny - at most 2000 numbers of at most 2000 - so any `O(total digits)` scan passes; the only real traps are mutating a value that is still needed and converting numbers to strings when arithmetic peeling is simpler.

## Approach

Accumulate both totals in one pass. For each value `v`, add it to the element sum, then peel its decimal digits with `v % 10` and `v /= 10`, adding each remainder to the digit sum. Peeling works on a local copy, so the array entry itself is never modified.

```text
x = 0    # element sum
y = 0    # digit sum
for v in nums:
    x += v
    while v > 0:
        y += v % 10
        v = v // 10
return x - y
```

The reference returns `x - y`, not `|x - y|`: for every positive integer the sum of its digits is at most the number itself, because each digit `d` at position `p` contributes `d * 10^p >= d`. The element sum therefore always dominates the digit sum and the difference is already non-negative.

The invariant of the outer loop is that after processing a prefix, `x` is the element sum of that prefix and `y` its digit sum. The inner loop maintains that the digits already added to `y` plus the digits still in `v` are exactly the digits of the current number, and each iteration removes the least significant one. When the outer loop finishes, both values are totals over the whole array, so `x - y` is the requested difference.

## Complexity

- **Time:** `O(n log M)` - every number is divided by 10 until it reaches zero, where `M` is the largest value (at most 2000, so at most four digits); `n <= 2000`.
- **Space:** `O(1)` - two accumulators and the loop variable.

## Edge cases

- Single-digit numbers: their digit sum equals their value, so they contribute nothing to the difference.
- Numbers with trailing zeros: `100` contributes `100` to `x` and `1` to `y`.
- A single element such as `[10]`: returns `10 - 1 = 9`.
- All elements single digit: returns `0`, as in the second example.
- Maximum input (2000 values of 2000): `x = 4,000,000` and `y = 4,000`, still far inside 32-bit range.
- Peeling must use a copy: in a language where the loop variable aliases the array, decreasing it would corrupt the input.
